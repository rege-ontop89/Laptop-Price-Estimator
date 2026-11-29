# Laptop Price Estimator

Estimate the resale price of a used laptop, in Nigerian naira, from its specifications. Enter a laptop's brand, processor, RAM, storage, GPU, screen size, year and condition, and a machine learning model trained on real listings returns an estimated price.

**Live site: https://laptop-price-estimator-lime.vercel.app**

## How it works

```text
intro.html  ->  form.html  ->  POST /api/predict  ->  model.pkl  ->  result.html
 (landing)     (9 specs)       (FastAPI backend)    (scikit-learn)   (price + details)
```

1. The form collects the nine specifications the model was trained on.
2. `form.js` sends them as JSON to the backend's `/api/predict` endpoint.
3. The backend cleans the values the same way the training notebook did and asks the model for a price.
4. The result page shows the estimate alongside the specifications entered.

## The model

The model is built in `LaptopPriceEstimator/machineLearning/machine_learning_group_1.ipynb` (written for Google Colab) from `laptops_sample.csv`, a dataset of 510 used laptops.

- **Cleaning:** removes duplicates, lowercases text columns, and turns RAM such as `16GB` into the number `16`.
- **Preprocessing:** fills missing numbers with the median and missing text with the most common value, then one-hot encodes the text columns.
- **Model:** a Random Forest regressor, tuned with `RandomizedSearchCV`.
- **Results on the held-out test set:** mean absolute error of about ₦69,700 and R² of 0.60, against a baseline error of about ₦126,900 from always guessing the average price.

The model knows these values. The form only offers these, and the backend rejects GPU, storage type and condition values outside them.

| Input | Values |
|-------|--------|
| Brand | Acer, Apple, Asus, Dell, HP, Lenovo, Microsoft, Toshiba |
| Processor | Intel Core i3, i5, i7, i9; AMD Ryzen 3, 5, 7; Apple M1, M2 |
| RAM, storage, screen size, year | Numbers |
| Storage type | SSD, HDD |
| GPU | Integrated, dedicated |
| Condition | Excellent, good, fair |

## Project structure

```text
LaptopPriceEstimator/
├── pyproject.toml          Vercel settings and production dependencies
├── frontend/               Website: intro, form and result pages
│   └── ImagesForWebsite/   Images and icons
├── backend/                FastAPI app that serves the website and the API
│   ├── main.py
│   ├── test_api.py
│   ├── requirements.txt    Local development dependencies
│   └── README.md           API reference
└── machineLearning/        Dataset, training notebook and trained model.pkl
```

## Run it locally

You need Python 3.12 or 3.13 (scikit-learn 1.6.1, which the model was saved with, does not support 3.14 yet). From the `LaptopPriceEstimator` folder:

```bash
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload
```

Then open http://127.0.0.1:8000. Run the tests from the same folder with:

```bash
pytest backend
```

See [`LaptopPriceEstimator/backend/README.md`](LaptopPriceEstimator/backend/README.md) for the API's request and response format.

## Deployment

The site runs on Vercel, with the project's Root Directory set to `LaptopPriceEstimator`. Every push to `main` deploys automatically. One FastAPI app serves both the website (from Vercel's CDN) and the `/api` routes.

## Contributing

- `main` is protected. Work on a branch, then open a pull request. A pull request needs approval from the repository owner before it can be merged.
- Anything merged into `main` goes live straight away, so check your pages locally first.
- The model's inputs are shared by three places: the notebook, `backend/main.py` and the form in `frontend/form.html`. If you change one, change the other two to match.
- If the model is retrained with a different scikit-learn version, update the version pinned in `pyproject.toml` and `backend/requirements.txt`.

## Team

- [rege-ontop89](https://github.com/rege-ontop89)
- [dyoungscientist](https://github.com/dyoungscientist)
- [Isadora-boo](https://github.com/Isadora-boo)
- [jolasunkanmi](https://github.com/jolasunkanmi)
- [JoshBarieeba2008](https://github.com/JoshBarieeba2008)
- [kene-bit](https://github.com/kene-bit)
- [niniefut](https://github.com/niniefut)
- [olawaledev01](https://github.com/olawaledev01)
- [sophiaduruike](https://github.com/sophiaduruike)
- [valeria-glitch](https://github.com/valeria-glitch)
