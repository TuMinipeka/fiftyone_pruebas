import os
import pytest
from httpx import AsyncClient, ASGITransport

# Ensure required env vars exist before importing app configuration
os.environ.setdefault("GROQ_API_KEY", "test")

from app.main import app
from app.core import config


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
async def async_client(tmp_path, monkeypatch):
    # use a temporary upload directory for tests
    monkeypatch.setattr(config.settings, "upload_dir", str(tmp_path))
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as ac:
        yield ac
