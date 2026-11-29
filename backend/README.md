# Laptop Price Prediction API

A FastAPI backend that serves a trained machine-learning model (`model.pkl`) and returns a predicted laptop price in NGN.

## Setup

```bash
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8000`. Interactive docs are at `http://127.0.0.1:8000/docs`.

**Important:** place `model.pkl` in the same folder as `main.py`. If it is missing, the server still starts, but `/predict` returns `503 Model not loaded`.

## Endpoints

### `GET /`

Health check. Confirms the API is running.

```json
{ "status": "ok", "message": "Laptop price API is running" }
```

### `POST /predict`

Takes laptop specifications as JSON and returns a predicted price.

**Request body**

```json
{
  "brand": "HP",
  "processor": "Intel Core i5",
  "ram_gb": 8,
  "storage_gb": 512,
  "storage_type": "SSD",
  "screen_size": 15.6,
  "gpu": "integrated",
  "weight_kg": 1.8
}
```

**Response (200)**

```json
{
  "predicted_price": 450000,
  "currency": "NGN"
}
```

**Error responses**

| Code | Meaning |
|------|---------|
| 422  | Missing field or invalid value (e.g. `ram_gb` is negative, `storage_type` is not `ssd`/`hdd`/`hybrid`) |
| 500  | Prediction failed (details in the `detail` field) |
| 503  | Model not loaded (`model.pkl` missing or unreadable) |

## Connecting the model

`FEATURE_ORDER` and the `LaptopSpecs` class in `main.py` **must match the columns the model was trained on**: same names, same order, same allowed values. If they differ, `/predict` will return a 500 error.

Also install the same `scikit-learn` version the model was trained with, since a `.pkl` file can fail to load or give wrong results under a different version.

## Testing

```bash
pytest
```

Test the `GET /` and `POST /predict` endpoints before connecting the frontend. CORS is currently open to all origins (`allow_origins=["*"]`); restrict it to the frontend's URL before deploying.
