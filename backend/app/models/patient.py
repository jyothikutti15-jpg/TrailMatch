import json
from datetime import date, datetime
from typing import Optional
from uuid import uuid4

from sqlalchemy import Date, DateTime, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Patient(Base):
    __tablename__ = "patients"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now())

    # Demographics
    first_name: Mapped[str] = mapped_column(String(100))
    last_name: Mapped[str] = mapped_column(String(100))
    date_of_birth: Mapped[date] = mapped_column(Date)
    sex: Mapped[str] = mapped_column(String(20))
    zip_code: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)

    # Cancer details
    cancer_type: Mapped[str] = mapped_column(String(200))
    cancer_subtype: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    stage: Mapped[str] = mapped_column(String(20))
    diagnosis_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)

    # JSON-encoded arrays
    biomarkers: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    prior_treatments: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Clinical status
    ecog_status: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    comorbidities: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    additional_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    def get_biomarkers(self) -> list[str]:
        return json.loads(self.biomarkers) if self.biomarkers else []

    def get_prior_treatments(self) -> list[str]:
        return json.loads(self.prior_treatments) if self.prior_treatments else []

    def get_comorbidities(self) -> list[str]:
        return json.loads(self.comorbidities) if self.comorbidities else []

    def get_age(self) -> int:
        today = date.today()
        return today.year - self.date_of_birth.year - (
            (today.month, today.day) < (self.date_of_birth.month, self.date_of_birth.day)
        )
