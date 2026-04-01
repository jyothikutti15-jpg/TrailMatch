from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    ANTHROPIC_API_KEY: str = ""
    DATABASE_URL: str = "sqlite:///./trailmatch.db"
    CLINICALTRIALS_BASE_URL: str = "https://clinicaltrials.gov/api/v2"
    CLAUDE_MODEL: str = "claude-sonnet-4-20250514"
    MAX_TRIALS_PER_BATCH: int = 5
    MAX_TRIALS_TO_FETCH: int = 50
    CORS_ORIGINS: list[str] = ["http://localhost:5173"]

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
