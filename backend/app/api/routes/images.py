from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.vision_service import analyze_image, get_all_samples
from app.services.llm_service import analyze_with_llm
from app.core.config import settings
import aiofiles, uuid, os
from pathlib import Path

router = APIRouter(prefix="/images", tags=["images"])

@router.post("/upload")
async def upload_and_analyze(file: UploadFile = File(...)):
    # Validar tipo de archivo
    if not file.content_type.startswith("image/"):
        raise HTTPException(400, "Solo se aceptan imágenes")
    
    # Guardar imagen
    os.makedirs(settings.upload_dir, exist_ok=True)
    filename = f"{uuid.uuid4()}_{file.filename}"
    filepath = str(Path(settings.upload_dir) / filename)
    
    async with aiofiles.open(filepath, "wb") as f:
        content = await file.read()
        await f.write(content)
    
    # Analizar con FiftyOne + YOLO
    vision_result = analyze_image(filepath)
    sample = vision_result.pop("_sample", None)

    # Analizar con Groq LLM
    llm_analysis = analyze_with_llm(vision_result["detections"], file.filename)

    # Persistir el análisis en la muestra para poder mostrarlo luego en la galería
    if sample is not None:
        sample["llm_analysis"] = llm_analysis
        if hasattr(sample, "save"):
            sample.save()

    return {
        "success": True,
        "vision": vision_result,
        "llm_analysis": llm_analysis,
        "image_url": f"/static/{filename}"
    }

@router.get("/gallery")
async def get_gallery():
    return {"samples": get_all_samples()}