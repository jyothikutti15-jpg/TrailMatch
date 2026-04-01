from typing import Optional

from fastapi import APIRouter, HTTPException

from app.schemas.trial import Trial
from app.services.clinicaltrials import ct_client

router = APIRouter(prefix="/api/trials", tags=["trials"])


@router.get("/search", response_model=list[Trial])
async def search_trials(
    condition: Optional[str] = None,
    terms: Optional[str] = None,
    page_size: int = 20,
):
    if not condition and not terms:
        raise HTTPException(status_code=400, detail="Provide at least 'condition' or 'terms'")
    return await ct_client.search(condition=condition, terms=terms, page_size=page_size)


@router.get("/{nct_id}", response_model=Trial)
async def get_trial(nct_id: str):
    trial = await ct_client.get_study(nct_id)
    if not trial:
        raise HTTPException(status_code=404, detail="Trial not found")
    return trial
