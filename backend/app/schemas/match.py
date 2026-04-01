from typing import Optional

from pydantic import BaseModel

from app.schemas.trial import Trial


class CriterionAnalysis(BaseModel):
    criterion: str
    met: Optional[bool] = None
    reasoning: str


class TrialMatch(BaseModel):
    trial: Trial
    score: int
    eligibility_assessment: str
    explanation: str
    qualifying_factors: list[str] = []
    potential_concerns: list[str] = []
    criteria_analysis: list[CriterionAnalysis] = []


class MatchResponse(BaseModel):
    patient_id: str
    matches: list[TrialMatch]
    search_summary: str
    total_trials_found: int
    total_trials_analyzed: int
