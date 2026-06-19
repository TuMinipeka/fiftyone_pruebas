from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    groq_api_key: Optional[str] = None
    upload_dir: str = "./data/uploads"
    dataset_name: str = "wildlens_dataset"
    host: str = "0.0.0.0"
    port: int = 8000
    wildlens_use_mocks: bool = False

    class Config:
        env_file = ".env"

settings = Settings()