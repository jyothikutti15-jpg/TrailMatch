import asyncio
import json
import re
from typing import Optional

import anthropic

from app.config import settings
from app.models.patient import Patient
from app.schemas.match import CriterionAnalysis, MatchResponse, TrialMatch
from app.schemas.trial import Trial
from app.services.clinicaltrials import ct_client

SYSTEM_PROMPT = """You are an expert clinical trial matching specialist with deep knowledge of oncology, clinical trial eligibility criteria, and cancer staging systems.

Your task: Given a cancer patient's medical profile and a set of clinical trial eligibility criteria, assess how well the patient matches each trial.

IMPORTANT GUIDELINES:
- Be conservative: if information is missing, note it as INSUFFICIENT_INFO rather than assuming eligibility.
- Focus on hard exclusion criteria first (age, sex, prior malignancies, organ function requirements).
- Consider biomarker requirements carefully — many trials require specific mutations or expression levels.
- Note when prior treatments might disqualify (e.g., "treatment-naive" trials vs. "second-line" trials).
- ECOG performance status is a common gating criterion.
- Never make up medical facts or hallucinate criteria.
- This is for informational purposes only — always recommend discussing findings with an oncologist.

Respond ONLY with a valid JSON array. No markdown code fences, no extra text."""


def _build_patient_summary(patient: Patient) -> str:
    lines = [
        "## Patient Profile",
        f"- Age: {patient.get_age()}",
        f"- Sex: {patient.sex}",
        f"- Cancer Type: {patient.cancer_type}",
    ]
    if patient.cancer_subtype:
        lines.append(f"- Subtype: {patient.cancer_subtype}")
    lines.append(f"- Stage: {patient.stage}")
    if patient.diagnosis_date:
        lines.append(f"- Diagnosis Date: {patient.diagnosis_date}")

    biomarkers = patient.get_biomarkers()
    if biomarkers:
        lines.append("- Biomarkers:")
        for b in biomarkers:
            lines.append(f"  - {b}")

    treatments = patient.get_prior_treatments()
    if treatments:
        lines.append("- Prior Treatments:")
        for t in treatments:
            lines.append(f"  - {t}")

    if patient.ecog_status is not None:
        lines.append(f"- ECOG Performance Status: {patient.ecog_status}")

    comorbidities = patient.get_comorbidities()
    if comorbidities:
        lines.append("- Comorbidities:")
        for c in comorbidities:
            lines.append(f"  - {c}")

    if patient.additional_notes:
        lines.append(f"- Additional Notes: {patient.additional_notes}")

    return "\n".join(lines)


def _build_trials_section(trials: list[Trial]) -> str:
    sections = []
    for i, trial in enumerate(trials, 1):
        parts = [
            f"### Trial {i}: {trial.nct_id} — {trial.title}",
            f"Phase: {trial.phase or 'Not specified'}",
            f"Conditions: {', '.join(trial.conditions) if trial.conditions else 'Not specified'}",
        ]
        if trial.interventions:
            intv_names = [f"{iv.name} ({iv.type})" for iv in trial.interventions if iv.name]
            parts.append(f"Interventions: {', '.join(intv_names)}")
        if trial.min_age:
            parts.append(f"Minimum Age: {trial.min_age}")
        if trial.max_age:
            parts.append(f"Maximum Age: {trial.max_age}")
        if trial.sex and trial.sex != "ALL":
            parts.append(f"Sex: {trial.sex}")
        if trial.eligibility_criteria:
            parts.append(f"Eligibility Criteria:\n{trial.eligibility_criteria}")
        sections.append("\n".join(parts))
    return "\n\n".join(sections)


def _build_user_prompt(patient_summary: str, trials_section: str) -> str:
    return f"""{patient_summary}

## Clinical Trials to Evaluate

{trials_section}

## Instructions
For each trial, provide your assessment as a JSON array:
[
  {{
    "nct_id": "NCT...",
    "score": <0-100>,
    "eligibility_assessment": "LIKELY_ELIGIBLE" | "POSSIBLY_ELIGIBLE" | "LIKELY_INELIGIBLE" | "INSUFFICIENT_INFO",
    "explanation": "<2-3 sentence plain-language explanation>",
    "qualifying_factors": ["<factor1>", "<factor2>"],
    "potential_concerns": ["<concern1>"],
    "criteria_analysis": [
      {{"criterion": "<key criterion>", "met": true/false/null, "reasoning": "<brief>"}}
    ]
  }}
]

Analyze the top 3-5 most relevant inclusion AND exclusion criteria for each trial.
Score meaning: 90-100 = strong match, 70-89 = good match with minor unknowns, 50-69 = possible match with significant unknowns, 30-49 = likely issues, 0-29 = clear disqualification."""


def _prefilter_trials(patient: Patient, trials: list[Trial]) -> list[Trial]:
    """Eliminate trials that clearly don't match on basic criteria."""
    age = patient.get_age()
    filtered = []

    for trial in trials:
        # Status check
        if trial.status not in ("RECRUITING", "NOT_YET_RECRUITING", "ENROLLING_BY_INVITATION"):
            continue

        # Sex check
        if trial.sex and trial.sex != "ALL":
            if trial.sex.upper() == "FEMALE" and patient.sex.upper() not in ("FEMALE", "F"):
                continue
            if trial.sex.upper() == "MALE" and patient.sex.upper() not in ("MALE", "M"):
                continue

        # Age check
        if trial.min_age:
            min_match = re.match(r"(\d+)", trial.min_age)
            if min_match and age < int(min_match.group(1)):
                continue
        if trial.max_age:
            max_match = re.match(r"(\d+)", trial.max_age)
            if max_match and age > int(max_match.group(1)):
                continue

        filtered.append(trial)

    return filtered


def _parse_claude_response(text: str) -> list[dict]:
    """Parse JSON from Claude's response, handling common formatting issues."""
    cleaned = text.strip()
    # Remove markdown code fences if present
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    cleaned = cleaned.strip()

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Try to find a JSON array in the text
        match = re.search(r"\[[\s\S]*\]", cleaned)
        if match:
            try:
                return json.loads(match.group())
            except json.JSONDecodeError:
                pass
    return []


async def _analyze_batch(
    client: anthropic.AsyncAnthropic,
    patient_summary: str,
    trials: list[Trial],
) -> list[dict]:
    """Send a batch of trials to Claude for analysis."""
    trials_section = _build_trials_section(trials)
    user_prompt = _build_user_prompt(patient_summary, trials_section)

    try:
        response = await client.messages.create(
            model=settings.CLAUDE_MODEL,
            max_tokens=4096,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": user_prompt}],
        )
        text = response.content[0].text
        return _parse_claude_response(text)
    except Exception as e:
        print(f"Claude API error: {e}")
        return []


async def match_patient(patient: Patient) -> MatchResponse:
    """Full matching pipeline: search -> prefilter -> AI analyze -> rank."""

    # Step 1: Search ClinicalTrials.gov
    all_trials = await ct_client.search_for_patient(
        cancer_type=patient.cancer_type,
        stage=patient.stage,
        biomarkers=patient.get_biomarkers(),
    )
    total_found = len(all_trials)

    if not all_trials:
        return MatchResponse(
            patient_id=patient.id,
            matches=[],
            search_summary=f"No recruiting trials found for {patient.cancer_type}.",
            total_trials_found=0,
            total_trials_analyzed=0,
        )

    # Step 2: Pre-filter
    filtered = _prefilter_trials(patient, all_trials)
    total_analyzed = len(filtered)

    if not filtered:
        return MatchResponse(
            patient_id=patient.id,
            matches=[],
            search_summary=f"Found {total_found} trials but none passed basic eligibility filters.",
            total_trials_found=total_found,
            total_trials_analyzed=0,
        )

    # Step 3: AI analysis in batches
    client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
    patient_summary = _build_patient_summary(patient)

    batch_size = settings.MAX_TRIALS_PER_BATCH
    batches = [filtered[i:i + batch_size] for i in range(0, len(filtered), batch_size)]

    # Limit concurrent Claude calls
    semaphore = asyncio.Semaphore(3)

    async def bounded_analyze(batch):
        async with semaphore:
            return await _analyze_batch(client, patient_summary, batch)

    batch_results = await asyncio.gather(*[bounded_analyze(b) for b in batches])

    # Step 4: Merge results and attach trial data
    trial_map = {t.nct_id: t for t in filtered}
    matches = []

    for batch_result in batch_results:
        for assessment in batch_result:
            nct_id = assessment.get("nct_id", "")
            trial = trial_map.get(nct_id)
            if not trial:
                continue

            criteria_analysis = []
            for ca in assessment.get("criteria_analysis", []):
                criteria_analysis.append(CriterionAnalysis(
                    criterion=ca.get("criterion", ""),
                    met=ca.get("met"),
                    reasoning=ca.get("reasoning", ""),
                ))

            matches.append(TrialMatch(
                trial=trial,
                score=assessment.get("score", 0),
                eligibility_assessment=assessment.get("eligibility_assessment", "INSUFFICIENT_INFO"),
                explanation=assessment.get("explanation", ""),
                qualifying_factors=assessment.get("qualifying_factors", []),
                potential_concerns=assessment.get("potential_concerns", []),
                criteria_analysis=criteria_analysis,
            ))

    # Sort by score descending
    matches.sort(key=lambda m: m.score, reverse=True)

    return MatchResponse(
        patient_id=patient.id,
        matches=matches,
        search_summary=f"Found {total_found} trials, {total_analyzed} passed pre-filters, {len(matches)} analyzed by AI.",
        total_trials_found=total_found,
        total_trials_analyzed=total_analyzed,
    )
