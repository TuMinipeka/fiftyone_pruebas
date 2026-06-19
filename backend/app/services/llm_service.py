from groq import Groq
from types import SimpleNamespace
from app.core.config import settings


def _make_fake_client():
    # Minimal fake client with same attribute shape used in code
    def fake_create(*args, **kwargs):
        class FakeMsg:
            def __init__(self, content):
                self.content = content

        class FakeChoice:
            def __init__(self, msg):
                self.message = msg

        class FakeResponse:
            def __init__(self, text):
                self.choices = [FakeChoice(FakeMsg(text))]

        return FakeResponse("[MOCK] respuesta de LLM (clave GROQ no configurada)")

    return SimpleNamespace(chat=SimpleNamespace(completions=SimpleNamespace(create=fake_create)))


if settings.groq_api_key:
    client = Groq(api_key=settings.groq_api_key)
else:
    client = _make_fake_client()


def analyze_with_llm(detections: list, image_name: str) -> str:
    """Envía las detecciones de YOLO a Groq para análisis narrativo"""
    
    if not detections:
        return "No se detectaron objetos en la imagen."
    
    detections_text = "\n".join([
        f"- {d['label']} (confianza: {d['confidence']*100:.1f}%)"
        for d in detections
    ])
    
    prompt = f"""Eres un experto en fauna silvestre y Computer Vision.
    
Se analizó la imagen '{image_name}' y se detectaron los siguientes elementos:
{detections_text}

Por favor:
1. Identifica qué animal(es) aparecen en la imagen
2. Describe brevemente sus características y comportamiento típico
3. Menciona si hay alguna preocupación de conservación
4. Da un dato curioso sobre el/los animal(es) detectado(s)

Responde en español, de forma concisa pero informativa."""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=500,
        temperature=0.7
    )
    
    return response.choices[0].message.content