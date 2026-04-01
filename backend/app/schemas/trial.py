from typing import Optional

from pydantic import BaseModel


class TrialLocation(BaseModel):
    facility: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None


class Intervention(BaseModel):
    type: Optional[str] = None
    name: Optional[str] = None
    description: Optional[str] = None


class Trial(BaseModel):
    nct_id: str
    title: str
    status: str
    phase: Optional[str] = None
    conditions: list[str] = []
    brief_summary: Optional[str] = None
    eligibility_criteria: Optional[str] = None
    min_age: Optional[str] = None
    max_age: Optional[str] = None
    sex: Optional[str] = None
    locations: list[TrialLocation] = []
    interventions: list[Intervention] = []
    sponsor: Optional[str] = None
    study_url: str


class TrialSearchParams(BaseModel):
    condition: Optional[str] = None
    terms: Optional[str] = None
    phase: Optional[str] = None
    page_size: int = 20
