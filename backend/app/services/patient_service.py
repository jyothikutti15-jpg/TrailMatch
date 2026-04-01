import json

from sqlalchemy.orm import Session

from app.models.patient import Patient
from app.schemas.patient import PatientCreate, PatientResponse, PatientUpdate


def _patient_to_response(patient: Patient) -> PatientResponse:
    return PatientResponse(
        id=patient.id,
        first_name=patient.first_name,
        last_name=patient.last_name,
        date_of_birth=patient.date_of_birth,
        sex=patient.sex,
        zip_code=patient.zip_code,
        cancer_type=patient.cancer_type,
        cancer_subtype=patient.cancer_subtype,
        stage=patient.stage,
        diagnosis_date=patient.diagnosis_date,
        biomarkers=patient.get_biomarkers(),
        prior_treatments=patient.get_prior_treatments(),
        ecog_status=patient.ecog_status,
        comorbidities=patient.get_comorbidities(),
        additional_notes=patient.additional_notes,
        created_at=str(patient.created_at),
        updated_at=str(patient.updated_at),
    )


def create_patient(db: Session, data: PatientCreate) -> PatientResponse:
    patient = Patient(
        first_name=data.first_name,
        last_name=data.last_name,
        date_of_birth=data.date_of_birth,
        sex=data.sex,
        zip_code=data.zip_code,
        cancer_type=data.cancer_type,
        cancer_subtype=data.cancer_subtype,
        stage=data.stage,
        diagnosis_date=data.diagnosis_date,
        biomarkers=json.dumps(data.biomarkers),
        prior_treatments=json.dumps(data.prior_treatments),
        ecog_status=data.ecog_status,
        comorbidities=json.dumps(data.comorbidities),
        additional_notes=data.additional_notes,
    )
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return _patient_to_response(patient)


def get_patient(db: Session, patient_id: str) -> PatientResponse | None:
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        return None
    return _patient_to_response(patient)


def get_patient_model(db: Session, patient_id: str) -> Patient | None:
    return db.query(Patient).filter(Patient.id == patient_id).first()


def list_patients(db: Session, skip: int = 0, limit: int = 50) -> list[PatientResponse]:
    patients = db.query(Patient).order_by(Patient.updated_at.desc()).offset(skip).limit(limit).all()
    return [_patient_to_response(p) for p in patients]


def update_patient(db: Session, patient_id: str, data: PatientUpdate) -> PatientResponse | None:
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        return None

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if field in ("biomarkers", "prior_treatments", "comorbidities"):
            setattr(patient, field, json.dumps(value))
        else:
            setattr(patient, field, value)

    db.commit()
    db.refresh(patient)
    return _patient_to_response(patient)


def delete_patient(db: Session, patient_id: str) -> bool:
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        return False
    db.delete(patient)
    db.commit()
    return True
