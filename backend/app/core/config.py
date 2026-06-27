import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    HOST: str = "127.0.0.1"
    PORT: int = 8000
    DEBUG: bool = True
    API_VERSION: str = "1.0.0"
    
    DATABASE_URL: str = "sqlite:///./rootcause.db"
    
    AI_PROVIDER: str = "mock"
    
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    HINDSIGHT_API_KEY: str = ""
    CASCADEFLOW_API_KEY: str = ""
    
    LOG_LEVEL: str = "INFO"
    LOG_FILE_PATH: str = "./logs/rootcause_backend.log"

settings = Settings()
