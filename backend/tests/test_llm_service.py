import app.services.llm_service as ls


def test_analyze_with_llm_no_detections():
    out = ls.analyze_with_llm([], "imagen.jpg")
    assert "No se detectaron objetos" in out


def test_analyze_with_llm_mocked(monkeypatch):
    class FakeMessage:
        def __init__(self, content):
            self.content = content

    class Choice:
        def __init__(self, msg):
            self.message = msg

    class FakeResponse:
        def __init__(self, text):
            self.choices = [Choice(FakeMessage(text))]

    def fake_create(*args, **kwargs):
        return FakeResponse("Respuesta de prueba")

    # Monkeypatch the client's chat completions create
    monkeypatch.setattr(ls.client.chat.completions, "create", fake_create)

    detections = [{"label": "ciervo", "confidence": 0.85}]
    resp = ls.analyze_with_llm(detections, "img.jpg")
    assert "Respuesta de prueba" in resp
