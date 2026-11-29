import importlib
import logging
from pathlib import Path

try:
    pd = importlib.import_module("pandas")
except ModuleNotFoundError as exc:
    raise RuntimeError("Pandas is required; install it with 'pip install pandas'") from exc

try:
    pydantic = importlib.import_module("pydantic")
    BaseModel = pydantic.BaseModel
    Field = pydantic.Field
except ModuleNotFoundError as exc:
    raise RuntimeError("Pydantic is required; install it with 'pip install pydantic'") from exc

try:
    fastapi = importlib.import_module("fastapi")
    FastAPI = fastapi.FastAPI
    HTTPException = fastapi.HTTPException
    CORSMiddleware = importlib.import_module("fastapi.middleware.cors").CORSMiddleware
    RedirectResponse = importlib.import_module("fastapi.responses").RedirectResponse
except ModuleNotFoundError as exc:
    raise RuntimeError("FastAPI is required; install it with 'pip install fastapi'") from exc

logger = logging.getLogger("laptop-api")

# The trained model lives in the machineLearning folder next to this one
MODEL_PATH = Path(__file__).parent.parent / "machineLearning" / "model.pkl"

# Column names the model was trained on (see machine_learning_group_1.ipynb)
FEATURE_ORDER = [
    "brand",
    "cpu",
    "ram",
    "storage_gb",
    "storage_type",
    "gpu",
    "screen_in",
    "year",
    "condition",
]

# Text columns the notebook lowercases before training
CATEGORICAL = ["brand", "cpu", "storage_type", "gpu", "condition"]

app = FastAPI(title="Laptop Price Prediction API")

# The deployed site calls the API from the same address, so CORS only matters
# when a page is opened as a local file or from another dev server. The API
# holds no private data, so any origin may call it.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    joblib = importlib.import_module("joblib")
    model = joblib.load(MODEL_PATH)
except Exception as exc:  # model missing/corrupt shouldn't crash import
    logger.error("Could not load model: %s", exc)
    model = None


class LaptopSpecs(BaseModel):
    brand: str = Field(..., min_length=1)
    cpu: str = Field(..., min_length=1)
    ram: int = Field(..., gt=0, le=256)
    storage_gb: int = Field(..., gt=0, le=8192)
    storage_type: str = Field(..., pattern="^(?i:ssd|hdd)$")
    gpu: str = Field(..., pattern="^(?i:integrated|dedicated)$")
    screen_in: float = Field(..., gt=5, le=25)
    year: int = Field(..., ge=2000, le=2100)
    condition: str = Field(..., pattern="^(?i:excellent|good|fair)$")


@app.get("/", include_in_schema=False)
def home():
    return RedirectResponse("/intro.html")


@app.get("/api/health")
def health():
    return {"status": "ok", "message": "Laptop price API is running"}


@app.post("/api/predict")
def predict(specs: LaptopSpecs):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    try:
        data = specs.model_dump()
        for c in CATEGORICAL:
            data[c] = data[c].strip().lower()
        df = pd.DataFrame([[data[c] for c in FEATURE_ORDER]], columns=FEATURE_ORDER)
        price = float(model.predict(df)[0])
    except Exception as exc:
        logger.exception("Prediction failed")
        raise HTTPException(status_code=500, detail=f"Prediction error: {exc}")

    return {"price": round(price, 2), "currency": "NGN"}


# Serve the website. API routes above are matched first. The path is relative
# to the LaptopPriceEstimator folder, which is where the server must be started
# (and where Vercel runs it). On Vercel these files are served from the CDN.
app.frontend("/", directory="frontend")
