import fiftyone as fo
from ultralytics import YOLO
from app.core.fiftyone_client import dataset, vision_model
from pathlib import Path
import uuid

def analyze_image(filepath: str) -> dict:
    """Corre YOLO sobre una imagen y la registra en FiftyOne/MongoDB"""
    
    # 1. Correr YOLO
    results = vision_model(filepath)[0]
    
    # 2. Convertir detecciones al formato FiftyOne
    detections = []
    for box in results.boxes:
        label = vision_model.names[int(box.cls)]
        confidence = float(box.conf)
        x1, y1, x2, y2 = box.xyxyn[0].tolist()  # normalizado 0-1
        
        detections.append(fo.Detection(
            label=label,
            confidence=confidence,
            bounding_box=[x1, y1, x2 - x1, y2 - y1]  # formato FiftyOne [x,y,w,h]
        ))
    
    # 3. Crear Sample y guardar en FiftyOne (→ MongoDB)
    sample = fo.Sample(filepath=filepath)
    sample["detections"] = fo.Detections(detections=detections)
    sample["analyzed"] = True
    dataset.add_sample(sample)
    
    # 4. Devolver resultado estructurado
    return {
        "sample_id": str(sample.id),
        "filepath": filepath,
        "detections": [
            {
                "label": d.label,
                "confidence": round(d.confidence, 3),
                "bounding_box": d.bounding_box,
            }
            for d in detections
        ],
        "total_objects": len(detections),
        "_sample": sample,
    }

def get_all_samples() -> list:
    """Trae todas las imágenes guardadas en FiftyOne/MongoDB"""
    samples = []
    for s in dataset:
        try:
            llm_analysis = s["llm_analysis"]
        except Exception:
            llm_analysis = None
        samples.append({
            "id": str(s.id),
            "filepath": s.filepath,
            "detections": [
                {
                    "label": d.label,
                    "confidence": round(d.confidence, 3),
                    "bounding_box": d.bounding_box,
                }
                for d in (s.detections.detections if s.detections else [])
            ],
            "llm_analysis": llm_analysis,
        })
    return samples