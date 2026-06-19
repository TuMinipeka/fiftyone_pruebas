from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api.routes import images
from app.core.config import settings
import os

app = FastAPI(title="WildLens AI", version="1.0.0")

# CORS para el frontend React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Servir imágenes estáticas
os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/static", StaticFiles(directory=settings.upload_dir), name="static")

# Rutas
app.include_router(images.router, prefix="/api")

@app.get("/")
async def root():
    return {"status": "WildLens AI running 🦁"}