from pathlib import Path
import joblib
import numpy as np
from django.conf import settings

class ModelUnavailableError(Exception):
    pass

def predict_with_sklearn(model_name, features):
    path = settings.MODEL_PATHS.get(model_name)
    if path is None:
        raise ModelUnavailableError(f"Unknown model: {model_name}")
    if not Path(path).is_file():
        raise ModelUnavailableError(
            f"Model artifact for '{model_name}' is missing. Expected file: {path}"
        )
    try:
        model = joblib.load(path)
        prediction = int(np.asarray(model.predict(features)).reshape(-1)[0])
        probability = None
        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(features)[0]
            classes = list(getattr(model, "classes_", []))
            positive_index = classes.index(1) if 1 in classes else (1 if len(probabilities) > 1 else 0)
            probability = float(probabilities[positive_index])
        elif hasattr(model, "decision_function"):
            # Do not label a raw decision score as probability.
            probability = None
    except Exception as exc:
        raise ModelUnavailableError(f"Model inference failed: {exc}") from exc

    if prediction not in (0, 1):
        raise ModelUnavailableError(
            "The selected artifact did not return the expected binary labels 0/1."
        )
    return {
        "prediction": prediction,
        "prediction_label": "ASD" if prediction == 1 else "Typical Control",
        "asd_probability": probability,
    }


def available_models():

    models = [
        {
            "id": name,
            "name": name.replace("_", " ").title(),
            "available": Path(path).is_file()
        }
        for name, path in settings.MODEL_PATHS.items()
    ]

    from .gat_service import gat_is_available

    models.append({
        "id": "gat",
        "name": "Graph Attention Network (GAT)",
        "available": gat_is_available()
    })

    return models
