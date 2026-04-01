from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.match import MatchResponse
from app.services import patient_service
from app.services.matching_engine import match_patient

router = APIRouter(prefix="/api/matching", tags=["matching"])


@router.post("/{patient_id}", response_model=MatchResponse)
async def run_matching(patient_id: str, db: Session = Depends(get_db)):
    patient = patient_service.get_patient_model(db, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    result = await match_patient(patient)
    return result
