# Laptop Price Prediction API

A FastAPI backend that serves a trained machine-learning model (`model.pkl`) and returns a predicted laptop price in NGN. It also serves the website in `../frontend`, so one server runs the whole app, locally and on Vercel.

## Setup

Run these from the `LaptopPriceEstimator` folder (the one that holds `backend/`, `frontend/` and `machineLearning/`), not from inside `backend/`:

```bash
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload
```

Open `http://127.0.0.1:8000` for the website. Interactive API docs are at `http://127.0.0.1:8000/docs`.

The API loads the trained model from `../machineLearning/model.pkl`. If it is missing, the server still starts, but `/predict` returns `503 Model not loaded`.

## Endpoints

### `GET /api/health`

Health check. Confirms the API is running.

```json
{ "status": "ok", "message": "Laptop price API is running" }
```

### `POST /api/predict`

Takes laptop specifications as JSON and returns a predicted price.

**Request body**

```json
{
  "brand": "hp",
  "cpu": "i5",
  "ram": 8,
  "storage_gb": 512,
  "storage_type": "ssd",
  "gpu": "integrated",
  "screen_in": 15.6,
  "year": 2021,
  "condition": "good"
}
```

These are the columns the model was trained on. Text values are lowercased before prediction, so `"HP"` and `"hp"` give the same price. Values the model knows:

| Field | Values |
|-------|--------|
| `brand` | acer, apple, asus, dell, hp, lenovo, microsoft, toshiba |
| `cpu` | i3, i5, i7, i9, ryzen3, ryzen5, ryzen7, m1, m2 |
| `storage_type` | ssd, hdd |
| `gpu` | integrated, dedicated |
| `condition` | excellent, good, fair |

An unknown `brand` or `cpu` is accepted but ignored by the model, which makes the estimate less accurate. The frontend form only offers the values above.

**Response (200)**

```json
{
  "price": 450000,
  "currency": "NGN"
}
```

**Error responses**

| Code | Meaning |
|------|---------|
| 422  | Missing field or invalid value (e.g. `ram` is negative, `gpu` is not `integrated`/`dedicated`) |
| 500  | Prediction failed (details in the `detail` field) |
| 503  | Model not loaded (`model.pkl` missing or unreadable) |

## Connecting the model

`FEATURE_ORDER` and the `LaptopSpecs` class in `main.py` **must match the columns the model was trained on** in `machine_learning_group_1.ipynb`. If the model is retrained with different columns, update both, or `/predict` will return a 500 error.

`model.pkl` was saved with scikit-learn 1.6.1, so `requirements.txt` and `../pyproject.toml` pin that version. A `.pkl` file can fail to load or give wrong results under a different version. If the model is retrained with a newer scikit-learn, update both pins.

## Testing

From the `LaptopPriceEstimator` folder:

```bash
pytest backend
```

The tests cover the health check, predictions against the real model, input validation, and that the website pages are served.

CORS is open to all origins (`allow_origins=["*"]`) on purpose. The deployed site calls the API from the same address, so CORS only matters when a page is opened as a local file or from another dev server, and the API holds no private data.

## Deployment (Vercel)

`../pyproject.toml` tells Vercel to run `backend.main:app` and to serve `frontend/` from its CDN. In the Vercel project settings, the **Root Directory** must be `LaptopPriceEstimator`. Every push to `main` redeploys.
