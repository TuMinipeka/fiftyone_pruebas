import uuid
from types import SimpleNamespace

import app.services.vision_service as vs


class FakeBox:
    def __init__(self, cls, conf, xyxyn):
        self.cls = cls
        self.conf = conf
        self.xyxyn = xyxyn


class FakeResult:
    def __init__(self, boxes):
        self.boxes = boxes


def test_analyze_image_single_detection(monkeypatch, tmp_path):
    # Prepare a fake vision_model that returns one box
    box = FakeBox(cls=0, conf=0.85, xyxyn=[SimpleNamespace(tolist=lambda: [0.1, 0.2, 0.4, 0.5])])
    results = FakeResult(boxes=[box])

    fake_vm = lambda path: [results]
    fake_vm.names = {0: "ciervo"}

    # Fake fiftyone objects
    captured = {
        "samples": []
    }

    class FakeDetection:
        def __init__(self, label, confidence, bounding_box):
            self.label = label
            self.confidence = confidence
            self.bounding_box = bounding_box

    class FakeDetections:
        def __init__(self, detections):
            self.detections = detections

    class FakeSample:
        def __init__(self, filepath):
            self.id = uuid.uuid4()
            self.filepath = filepath
            self._fields = {}
        def __setitem__(self, key, value):
            self._fields[key] = value
        def __getitem__(self, key):
            return self._fields.get(key)

    class FakeDataset(list):
        def add_sample(self, sample):
            self.append(sample)

    fake_dataset = FakeDataset()

    # Monkeypatch the objects in the vision_service module
    monkeypatch.setattr(vs, "vision_model", fake_vm)
    monkeypatch.setattr(vs, "dataset", fake_dataset)
    monkeypatch.setattr(vs, "fo", SimpleNamespace(
        Detection=FakeDetection,
        Detections=FakeDetections,
        Sample=FakeSample
    ))

    # Create a fake image file path
    filepath = str(tmp_path / "img.jpg")
    with open(filepath, "wb") as f:
        f.write(b"\x00")

    result = vs.analyze_image(filepath)

    assert result["filepath"] == filepath
    assert result["total_objects"] == 1
    assert result["detections"][0]["label"] == "ciervo"


def test_get_all_samples(monkeypatch):
    # Create fake sample-like objects
    class SDet:
        def __init__(self, label, conf):
            self.label = label
            self.confidence = conf

    class SDets:
        def __init__(self, dets):
            self.detections = dets

    class SampleObj:
        def __init__(self, id_, filepath, dets):
            self.id = id_
            self.filepath = filepath
            self.detections = SDets(dets)

    sample1 = SampleObj(uuid.uuid4(), "/tmp/a.jpg", [SDet("perro", 0.9)])
    sample2 = SampleObj(uuid.uuid4(), "/tmp/b.jpg", [])

    fake_dataset = [sample1, sample2]
    monkeypatch.setattr(vs, "dataset", fake_dataset)

    out = vs.get_all_samples()
    assert isinstance(out, list)
    assert out[0]["filepath"] == "/tmp/a.jpg"
    assert out[0]["detections"][0]["label"] == "perro"
