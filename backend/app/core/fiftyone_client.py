import os
from app.core.config import settings

# Support a mock/dev mode to avoid heavy dependencies (FiftyOne, YOLO)
USE_MOCKS = os.environ.get("WILDLENS_USE_MOCKS", "0") == "1"

if USE_MOCKS:
    # Minimal fake dataset and vision_model for local dev/testing
    class FakeSample:
        def __init__(self, filepath):
            import uuid

            self.id = uuid.uuid4()
            self.filepath = filepath
            self._fields = {}

        def __setitem__(self, key, value):
            self._fields[key] = value

        def __getitem__(self, key):
            return self._fields.get(key)

    class FakeDetections:
        def __init__(self, detections):
            self.detections = detections

    class FakeDetection:
        def __init__(self, label, confidence, bounding_box):
            self.label = label
            self.confidence = confidence
            self.bounding_box = bounding_box

    class FakeDataset(list):
        def add_sample(self, sample):
            self.append(sample)

    class FakeBox:
        def __init__(self, cls, conf, xyxyn):
            self.cls = cls
            self.conf = conf
            self.xyxyn = xyxyn

    class FakeResult:
        def __init__(self, boxes):
            self.boxes = boxes

    def fake_vision_model(path):
        # return empty results by default
        return [FakeResult(boxes=[])]

    fake_vision_model.names = {}

    dataset = FakeDataset()
    vision_model = fake_vision_model
else:
    import fiftyone as fo
    import fiftyone.zoo as foz

    # Dataset global persistente en MongoDB local
    def get_or_create_dataset() -> fo.Dataset:
        if fo.dataset_exists(settings.dataset_name):
            return fo.load_dataset(settings.dataset_name)

        dataset = fo.Dataset(name=settings.dataset_name, persistent=True)
        print(f"✅ Dataset '{settings.dataset_name}' creado en MongoDB local")
        return dataset

    # Modelo YOLO cargado una sola vez al iniciar
    def load_vision_model():
        from ultralytics import YOLO

        model = YOLO("yolov8n.pt")  # nano = más rápido para dev
        print("✅ YOLOv8 cargado")
        return model

    dataset = get_or_create_dataset()
    vision_model = load_vision_model()