from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import matching, patients, trials
from app.services.clinicaltrials import ct_client


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield
    await ct_client.close()


app = FastAPI(
    title="TrailMatch",
    description="AI-powered clinical trial matching for cancer patients",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(patients.router)
app.include_router(trials.router)
app.include_router(matching.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "TrailMatch"}
