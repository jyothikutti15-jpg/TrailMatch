from datetime import date
from typing import Optional

from pydantic import BaseModel, computed_field


class PatientCreate(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: date
    sex: str
    zip_code: Optional[str] = None
    cancer_type: str
    cancer_subtype: Optional[str] = None
    stage: str
    diagnosis_date: Optional[date] = None
    biomarkers: list[str] = []
    prior_treatments: list[str] = []
    ecog_status: Optional[int] = None
    comorbidities: list[str] = []
    additional_notes: Optional[str] = None


class PatientUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    date_of_birth: Optional[date] = None
    sex: Optional[str] = None
    zip_code: Optional[str] = None
    cancer_type: Optional[str] = None
    cancer_subtype: Optional[str] = None
    stage: Optional[str] = None
    diagnosis_date: Optional[date] = None
    biomarkers: Optional[list[str]] = None
    prior_treatments: Optional[list[str]] = None
    ecog_status: Optional[int] = None
    comorbidities: Optional[list[str]] = None
    additional_notes: Optional[str] = None


class PatientResponse(BaseModel):
    id: str
    first_name: str
    last_name: str
    date_of_birth: date
    sex: str
    zip_code: Optional[str] = None
    cancer_type: str
    cancer_subtype: Optional[str] = None
    stage: str
    diagnosis_date: Optional[date] = None
    biomarkers: list[str] = []
    prior_treatments: list[str] = []
    ecog_status: Optional[int] = None
    comorbidities: list[str] = []
    additional_notes: Optional[str] = None
    created_at: str
    updated_at: str

    @computed_field
    @property
    def age(self) -> int:
        today = date.today()
        dob = self.date_of_birth
        return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))

    model_config = {"from_attributes": True}
