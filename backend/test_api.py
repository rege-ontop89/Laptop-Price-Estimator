from fastapi.testclient import TestClient  # pyright: ignore[reportMissingImports]

from main import app

client = TestClient(app)

VALID = {
    "brand": "HP",
    "processor": "Intel Core i5",
    "ram_gb": 8,
    "storage_gb": 512,
    "storage_type": "SSD",
    "screen_size": 15.6,
    "gpu": "integrated",
    "weight_kg": 1.8,
}


def test_health():
    r = client.get("/")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_predict_valid():
    r = client.post("/predict", json=VALID)
    assert r.status_code == 200
    body = r.json()
    assert "predicted_price" in body and body["currency"] == "NGN"


def test_missing_field():
    bad = {k: v for k, v in VALID.items() if k != "ram_gb"}
    assert client.post("/predict", json=bad).status_code == 422


def test_invalid_value():
    bad = {**VALID, "ram_gb": -4}
    assert client.post("/predict", json=bad).status_code == 422
