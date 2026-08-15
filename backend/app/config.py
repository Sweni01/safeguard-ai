from pydantic_settings import BaseSettings
from pydantic import Field
import secrets


class Settings(BaseSettings):
    # Security
    SECRET_KEY: str = Field(default_factory=lambda: secrets.token_hex(32))
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    # Database
    DATABASE_URL: str = "sqlite:///./safeguard.db"

    # Application
    APP_NAME: str = "SAFEGUARD AI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    DEMO_MODE: bool = True
    SIMULATION_SPEED: float = 1.0

    # Risk weights (must sum to 1.0)
    PPE_WEIGHT: float = 0.25
    FATIGUE_WEIGHT: float = 0.20
    BEHAVIOR_WEIGHT: float = 0.20
    ENVIRONMENTAL_WEIGHT: float = 0.25
    EXPOSURE_WEIGHT: float = 0.10

    # Risk level thresholds
    RISK_SAFE_MAX: int = 24
    RISK_LOW_MAX: int = 49
    RISK_MEDIUM_MAX: int = 69
    RISK_HIGH_MAX: int = 84
    # CRITICAL: 85-100

    # ML model path
    MODEL_PATH: str = "models/incident_predictor.pkl"

    # CORS
    ALLOWED_ORIGINS: list = ["*"]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


settings = Settings()


def get_risk_weights() -> dict:
    return {
        "ppe": settings.PPE_WEIGHT,
        "fatigue": settings.FATIGUE_WEIGHT,
        "behavior": settings.BEHAVIOR_WEIGHT,
        "environmental": settings.ENVIRONMENTAL_WEIGHT,
        "exposure": settings.EXPOSURE_WEIGHT,
    }
