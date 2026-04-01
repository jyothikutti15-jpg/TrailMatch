# TrailMatch — CancerX Accelerator 2026 Application Guide

## Quick Facts

| Item | Detail |
|------|--------|
| **Program** | CancerX Accelerator 2026 |
| **Theme** | Clinical Trials Reimagined: Access & Research Innovation |
| **Applications Open** | September 2025 (next cycle) |
| **Deadline** | ~October 28 (14 days to complete after starting) |
| **Cohort Announcement** | January 2026 |
| **Program Runs** | February – July 2026 |
| **Demo Day** | June 2026, Boston |
| **Contact** | accelerator@cancerx.health |
| **Apply** | https://www.cancerx.health/accelerator |

---

## Eligibility Requirements

CancerX requires applicants to have:

1. **Validated product** ready for scaling
2. **Proof of concept** with at least **50 live cancer patients** in clinical settings
3. **Minimum 10 full-time employees** (or equivalent)
4. **Designated liaison** to engage with the CancerX team during the program
5. **Alignment** with one of four theme areas
6. **Champion interest** — at least 2 champion organizations must indicate strong interest during selection

### Gap Analysis — What TrailMatch Needs Before Applying

| Requirement | Current Status | Action Needed |
|-------------|---------------|---------------|
| Validated product | MVP built, working | Need pilot deployments |
| 50+ cancer patients | 0 | **Critical**: Partner with oncology clinics for pilot |
| 10 FTEs | Solo/small team | Grow team or show equivalent capacity |
| Theme alignment | Perfect fit ("Clinical Trials Reimagined") | None |
| Champion orgs | None yet | Build relationships with cancer centers |

---

## Application Sections — What You Need to Prepare

Based on CancerX's evaluation criteria and application guide, prepare the following:

### 1. Company Overview

- **Company name, website, founding date**
- **Mission statement**: "TrailMatch uses AI to automatically match cancer patients with clinical trials they qualify for, addressing the fact that 80%+ of patients are unaware of trials available to them."
- **Stage**: Seed / Pre-seed
- **Location and team size**
- **Elevator pitch** (2-3 sentences)

### 2. Problem & Market

- **The problem**: Over 80% of cancer patients are unaware of clinical trials they qualify for. Manual trial matching is time-consuming, requires specialist knowledge, and is bottlenecked by overworked oncology teams.
- **Market size**: 2M+ new cancer diagnoses/year in the US alone. ~120K active clinical trials on ClinicalTrials.gov. Multi-billion dollar clinical trial recruitment market.
- **Why now**: Advances in AI (large language models) can now read and reason about complex eligibility criteria — something that was impossible 2 years ago.

### 3. Product & Technology

- **What it does**: AI-powered platform that takes a patient's medical profile and automatically searches, analyzes, and ranks matching clinical trials from ClinicalTrials.gov.
- **How it works**:
  1. Clinician or patient enters medical profile (cancer type, stage, biomarkers, treatments, demographics)
  2. System queries ClinicalTrials.gov with multiple targeted searches
  3. AI pre-filters on hard criteria (age, sex)
  4. Claude AI analyzes full eligibility criteria for each trial
  5. Returns ranked matches with scores, explanations, qualifying factors, and concerns
- **Key differentiators**:
  - Uses real-time data from ClinicalTrials.gov (not a static database)
  - AI reads and reasons about eligibility criteria in natural language
  - Explains *why* a patient qualifies (not just a list of trials)
  - Per-criterion analysis with traffic-light indicators
  - Biomarker-aware matching (EGFR, ALK, PD-L1, etc.)
- **Tech stack**: Python/FastAPI backend, React frontend, Claude AI (Anthropic), ClinicalTrials.gov API v2
- **Demo**: Include screenshots or a live demo video

### 4. Traction & Validation

This is the hardest section. To strengthen your application:

- **Pilot data**: Partner with 1-2 oncology clinics to run TrailMatch on real (de-identified) patient profiles
- **Accuracy metrics**: Compare AI matches vs. what oncologists would recommend
- **Time saved**: Measure hours saved per patient vs. manual trial search
- **Patient/clinician testimonials**
- **Letters of support** from oncologists or cancer centers

### 5. Team

- **Founders**: Background, expertise, why you're the right team
- **Key hires needed**: Clinical advisor, regulatory, sales
- **Advisory board**: Recruit 1-2 oncologists and a health IT expert as advisors before applying

### 6. Business Model & Revenue

- **B2B SaaS to oncology practices and cancer centers**
  - Per-patient matching fee or monthly subscription
  - Pricing: ~$50-200/patient match or $2K-10K/month per institution
- **B2B to pharma/CROs** (clinical research organizations)
  - Trial sponsors pay for patient matching to accelerate enrollment
  - This is where the big revenue is ($10K-100K+ per trial)
- **Revenue projections**: 3-year model showing path to sustainability

### 7. Funding & Financials

- **Previous funding** (rounds, amounts, investors)
- **Current revenue** (if any)
- **Current burn rate**
- **Funding needs**: How much you're raising and what for
- **Use of funds**: Engineering, clinical validation, sales, regulatory

### 8. Security & Compliance

CancerX specifically asks about:

- **HIPAA compliance plan**: How you protect PHI (Protected Health Information)
- **Security policies**: Data encryption, access controls, audit logs
- **Staff security training protocols**
- **SOC 2 compliance** (planned or achieved)
- **Data handling**: Where patient data is stored, how it's processed, retention policies
- **AI safety**: How you prevent hallucinations/errors in medical matching

### 9. Impact & Scalability

- **Cancer impact**: How many patients could benefit? (2M+/year in US)
- **Health equity**: How TrailMatch improves access for underserved populations
  - Rural patients far from academic medical centers
  - Patients without access to specialized oncologists
  - Non-English speakers (future: multilingual support)
- **Scalability**: Cloud-based, works for any cancer type, uses public trial data

### 10. CancerX Theme Alignment

Map TrailMatch directly to **"Clinical Trials Reimagined: Access & Research Innovation"**:

| Theme Goal | How TrailMatch Delivers |
|------------|------------------------|
| Patient matching | AI matches patients to trials based on full eligibility criteria |
| Digital consent | Links directly to ClinicalTrials.gov for informed enrollment |
| Equitable recruitment | Removes knowledge gap — any patient/clinician can find trials |
| Access innovation | Works anywhere with internet; no specialist knowledge needed |

---

## Pitch Day Preparation (Round 2)

If selected for Pitch Days (November), prepare:

### Pitch Deck (10-12 slides)

1. **Title slide**: TrailMatch — AI Clinical Trial Matching
2. **Problem**: 80% of cancer patients unaware of trials; $2B+ spent on trial recruitment
3. **Solution**: AI reads eligibility criteria, matches patients, explains results
4. **Demo**: Screenshots/video of real matching results
5. **How it works**: Technical architecture (simple version)
6. **Traction**: Pilot results, testimonials, accuracy metrics
7. **Market**: TAM/SAM/SOM for clinical trial matching
8. **Business model**: B2B SaaS + pharma/CRO partnerships
9. **Team**: Founders + advisors
10. **Competition**: Manual matching, existing tools (TrialJectory, Tempus, etc.) — your AI advantage
11. **Financials**: Revenue projections, burn rate, funding ask
12. **Ask**: What you want from CancerX (partnerships, introductions, validation)

### Key Metrics to Have Ready

- Number of patients matched in pilots
- Match accuracy vs. oncologist recommendations
- Time to match (seconds vs. hours manually)
- Number of cancer types supported
- Trial coverage (% of ClinicalTrials.gov)

---

## Timeline & Action Items

### Immediate (Now)

- [ ] Recruit 1-2 oncologist advisors
- [ ] Partner with a cancer center for pilot (aim for 50+ patients)
- [ ] Incorporate the company (if not done)
- [ ] Set up HIPAA-compliant infrastructure (encrypted DB, access controls, BAA with cloud provider)
- [ ] Create pitch deck

### Before Application Opens (~September 2025)

- [ ] Complete pilot with 50+ cancer patients
- [ ] Collect accuracy metrics and testimonials
- [ ] Build team to 10+ (employees + contractors + advisors)
- [ ] Prepare all application materials
- [ ] Get 2+ champion organizations interested (cancer centers, pharma)
- [ ] Draft security and compliance documentation

### Application Period (~September-October 2025)

- [ ] Submit application within 14-day window
- [ ] Ensure all sections are complete with concrete examples
- [ ] Have letters of support ready

---

## Competitors to Position Against

| Competitor | What They Do | TrailMatch Advantage |
|-----------|-------------|---------------------|
| Tempus | Genomic testing + trial matching | TrailMatch is software-only, lower cost, faster to deploy |
| TrialJectory | AI trial matching | TrailMatch uses real-time ClinicalTrials.gov data, not static |
| Massive Bio | Concierge trial matching | TrailMatch is self-service, scalable, instant results |
| IBM Watson (discontinued) | Was AI for oncology | Discontinued — market gap exists |
| Manual matching by oncologists | Standard of care | Takes hours per patient; TrailMatch takes seconds |

---

## Key Talking Points

1. **"80% of cancer patients never learn about trials they qualify for."** — This is the headline stat. Lead with it.
2. **"AI can now read and reason about eligibility criteria."** — This wasn't possible before LLMs.
3. **"We use real ClinicalTrials.gov data, not a curated subset."** — Comprehensive, always current.
4. **"The AI explains *why* — not just *what*."** — Clinicians need reasoning, not just a list.
5. **"Every trial a patient misses is a potential life-saving treatment they'll never know about."**
