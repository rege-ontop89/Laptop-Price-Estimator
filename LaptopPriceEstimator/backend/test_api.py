from fastapi.testclient import TestClient  # pyright: ignore[reportMissingImports]

from backend.main import app

client = TestClient(app)

VALID = {
    "brand": "HP",
    "cpu": "i5",
    "ram": 8,
    "storage_gb": 512,
    "storage_type": "SSD",
    "gpu": "integrated",
    "screen_in": 15.6,
    "year": 2021,
    "condition": "good",
}


def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_predict_valid():
    r = client.post("/api/predict", json=VALID)
    assert r.status_code == 200
    body = r.json()
    assert body["price"] > 0 and body["currency"] == "NGN"


def test_missing_field():
    bad = {k: v for k, v in VALID.items() if k != "ram"}
    assert client.post("/api/predict", json=bad).status_code == 422


def test_invalid_value():
    bad = {**VALID, "ram": -4}
    assert client.post("/api/predict", json=bad).status_code == 422


def test_unknown_category_rejected():
    bad = {**VALID, "gpu": "rtx 4090"}
    assert client.post("/api/predict", json=bad).status_code == 422


def test_case_does_not_change_price():
    upper = {**VALID, "brand": "HP", "storage_type": "SSD", "condition": "GOOD"}
    lower = {**VALID, "brand": "hp", "storage_type": "ssd", "condition": "good"}
    assert (
        client.post("/api/predict", json=upper).json()["price"]
        == client.post("/api/predict", json=lower).json()["price"]
    )


def test_home_redirects_to_intro_page():
    r = client.get("/", follow_redirects=False)
    assert r.status_code in (302, 307)
    assert r.headers["location"] == "/intro.html"


def test_website_pages_are_served():
    for page in ["/intro.html", "/form.html", "/result.html"]:
        r = client.get(page)
        assert r.status_code == 200, page
        assert "text/html" in r.headers["content-type"]
