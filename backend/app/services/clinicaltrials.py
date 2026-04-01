import asyncio
import json
import re
import time
import urllib.parse
import urllib.request
from typing import Optional

from app.config import settings
from app.schemas.trial import Intervention, Trial, TrialLocation

# Simple TTL cache
_cache: dict[str, tuple[float, list[Trial]]] = {}
CACHE_TTL = 900  # 15 minutes


def _parse_age(age_str: Optional[str]) -> Optional[str]:
    if not age_str:
        return None
    return age_str


def _normalize_study(study: dict) -> Optional[Trial]:
    """Convert a raw CT.gov API v2 study into our Trial schema."""
    try:
        proto = study.get("protocolSection", {})
        ident = proto.get("identificationModule", {})
        status_mod = proto.get("statusModule", {})
        desc = proto.get("descriptionModule", {})
        cond_mod = proto.get("conditionsModule", {})
        design = proto.get("designModule", {})
        elig = proto.get("eligibilityModule", {})
        contacts = proto.get("contactsLocationsModule", {})
        arms = proto.get("armsInterventionsModule", {})
        sponsor_mod = proto.get("sponsorCollaboratorsModule", {})

        nct_id = ident.get("nctId", "")
        if not nct_id:
            return None

        locations = []
        for loc in contacts.get("locations", []) or []:
            locations.append(TrialLocation(
                facility=loc.get("facility"),
                city=loc.get("city"),
                state=loc.get("state"),
                country=loc.get("country"),
            ))

        interventions = []
        for intv in arms.get("interventions", []) or []:
            interventions.append(Intervention(
                type=intv.get("type"),
                name=intv.get("name"),
                description=intv.get("description"),
            ))

        phases = design.get("phases", []) or []
        phase = "/".join(phases) if phases else None

        return Trial(
            nct_id=nct_id,
            title=ident.get("briefTitle", "Untitled"),
            status=status_mod.get("overallStatus", "Unknown"),
            phase=phase,
            conditions=cond_mod.get("conditions", []) or [],
            brief_summary=(desc.get("briefSummary") or "").strip(),
            eligibility_criteria=elig.get("eligibilityCriteria"),
            min_age=_parse_age(elig.get("minimumAge")),
            max_age=_parse_age(elig.get("maximumAge")),
            sex=elig.get("sex"),
            locations=locations[:10],
            interventions=interventions,
            sponsor=(sponsor_mod.get("leadSponsor") or {}).get("name"),
            study_url=f"https://clinicaltrials.gov/study/{nct_id}",
        )
    except Exception:
        return None


def _fetch_studies_sync(url: str) -> list[dict]:
    """Synchronous fetch using urllib (CT.gov blocks httpx/aiohttp)."""
    try:
        req = urllib.request.Request(url)
        req.add_header("User-Agent", "Mozilla/5.0 (TrailMatch/1.0)")
        req.add_header("Accept", "application/json")
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data.get("studies", [])
    except Exception:
        return []


def _fetch_study_sync(url: str) -> Optional[dict]:
    """Fetch a single study by URL."""
    try:
        req = urllib.request.Request(url)
        req.add_header("User-Agent", "Mozilla/5.0 (TrailMatch/1.0)")
        req.add_header("Accept", "application/json")
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except Exception:
        return None


class ClinicalTrialsClient:
    def __init__(self):
        self.base_url = settings.CLINICALTRIALS_BASE_URL

    def _build_search_url(
        self,
        condition: Optional[str] = None,
        terms: Optional[str] = None,
        status: str = "RECRUITING",
        page_size: int = 20,
    ) -> str:
        params: dict[str, str | int] = {
            "format": "json",
            "pageSize": min(page_size, 50),
            "filter.overallStatus": status,
        }
        if condition:
            params["query.cond"] = condition
        if terms:
            params["query.term"] = terms
        return f"{self.base_url}/studies?{urllib.parse.urlencode(params)}"

    async def search(
        self,
        condition: Optional[str] = None,
        terms: Optional[str] = None,
        status: str = "RECRUITING",
        page_size: int = 20,
    ) -> list[Trial]:
        cache_key = f"{condition}|{terms}|{status}|{page_size}"
        if cache_key in _cache:
            ts, cached = _cache[cache_key]
            if time.time() - ts < CACHE_TTL:
                return cached

        url = self._build_search_url(condition, terms, status, page_size)
        loop = asyncio.get_event_loop()
        studies = await loop.run_in_executor(None, _fetch_studies_sync, url)

        trials = []
        for study in studies:
            trial = _normalize_study(study)
            if trial:
                trials.append(trial)

        _cache[cache_key] = (time.time(), trials)
        return trials

    async def search_for_patient(
        self,
        cancer_type: str,
        stage: Optional[str] = None,
        biomarkers: Optional[list[str]] = None,
    ) -> list[Trial]:
        """Run multiple targeted searches and deduplicate results."""
        searches = []

        # Primary: cancer type + stage
        stage_term = f"stage {stage}" if stage else None
        searches.append(self.search(condition=cancer_type, terms=stage_term, page_size=20))

        # Biomarker-specific searches
        if biomarkers:
            actionable = [b for b in biomarkers if any(
                kw in b.upper() for kw in ["EGFR", "ALK", "ROS1", "HER2", "BRCA", "PD-L1",
                                             "KRAS", "BRAF", "MET", "RET", "NTRK", "PIK3CA",
                                             "MSI", "TMB", "FGFR"]
            )]
            for biomarker in actionable[:3]:
                searches.append(self.search(condition=cancer_type, terms=biomarker, page_size=10))

        # Broad search
        searches.append(self.search(condition=cancer_type, page_size=20))

        results = await asyncio.gather(*searches, return_exceptions=True)

        seen = set()
        unique_trials = []
        for result in results:
            if isinstance(result, Exception):
                continue
            for trial in result:
                if trial.nct_id not in seen:
                    seen.add(trial.nct_id)
                    unique_trials.append(trial)

        return unique_trials[:settings.MAX_TRIALS_TO_FETCH]

    async def get_study(self, nct_id: str) -> Optional[Trial]:
        url = f"{self.base_url}/studies/{nct_id}?format=json"
        loop = asyncio.get_event_loop()
        study = await loop.run_in_executor(None, _fetch_study_sync, url)
        if study:
            return _normalize_study(study)
        return None

    async def close(self):
        pass


ct_client = ClinicalTrialsClient()
