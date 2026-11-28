# ASD Detection Backend (research prototype)

This backend reproduces the fMRI-to-functional-connectivity path in the supplied notebooks.

## Pipeline implemented

1. Accept `.nii` or `.nii.gz` upload.
2. Require a 4D resting-state fMRI image.
3. Use the supplied Schaefer 2018 100-parcel atlas.
4. `NiftiLabelsMasker(labels_img=..., standardize=True, detrend=True)`.
5. `ConnectivityMeasure(kind="correlation")` -> 100x100 FC.
6. Extract `np.triu_indices(100, k=1)` -> 4,950 features.
7. Load the selected scikit-learn pipeline with joblib and predict labels 0/1.

This code does not register, spatially normalize, motion-correct, or otherwise preprocess raw MRI. It expects fMRI already compatible with the CPAC/filt_noglobal training inputs and atlas space.

## Setup (Windows)

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Place the Schaefer atlas at:
`backend/ml_assets/Schaefer2018_100Parcels_7Networks_order_FSLMNI152_2mm.nii.gz`

Place each exported model pipeline in `backend/ml_assets/` using the names in `.env`.
At minimum, export the verified Logistic Regression `GridSearchCV.best_estimator_` as `logistic_regression_model.pkl`.

```powershell
python manage.py migrate
python manage.py runserver
```

## Endpoints

- `GET http://127.0.0.1:8000/api/health/`
- `GET http://127.0.0.1:8000/api/models/`
- `POST http://127.0.0.1:8000/api/predict/` as multipart form data:
  - `fmri_file`: `.nii` or `.nii.gz`
  - `model_name`: `logistic_regression`, `svm`, `random_forest`, `extra_trees`, or `knn`

`/api/models/` reports which model artifacts are actually present. The other models remain unavailable until their own fitted pipelines are exported.

## Export the models from the model-selection notebook

Immediately after the `GridSearchCV` loop in `asd_detection_lgr.ipynb`, use:

```python
import joblib
import os

for display_name, filename in [
    ("Logistic Regression", "logistic_regression_model.pkl"),
    ("SVM (RBF / Linear)", "svm_model.pkl"),
    ("Random Forest", "random_forest_model.pkl"),
    ("Extra Trees", "extra_trees_model.pkl"),
    ("KNN", "knn_model.pkl"),
]:
    if display_name in best_models:
        joblib.dump(best_models[display_name], os.path.join(save_dir, filename))
```

This exports the actual best fitted pipelines from the active GridSearchCV loop. Do not use a later `final_model` variable unless you have confirmed it is the same fitted estimator.

## Important

- Label mapping in the supplied GAT notebook: `(DX_GROUP == 1).astype(int)`, so 1=ASD and 0=Typical Control.
- The uploaded notebook code only supplies a Logistic Regression/other sklearn model pipeline on flattened FC matrices. It does not train Linear Regression.
- GAT uses a separate PyTorch Geometric graph pipeline and `ensemble_gat_models.pth`; it is not loaded by this sklearn model service.
- The app is a research demonstration, not a clinical diagnostic device.
- Do not expose this unauthenticated upload/prediction API publicly without adding upload throttling, storage controls, and access protection.
