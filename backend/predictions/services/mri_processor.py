from pathlib import Path
import nibabel as nib
import numpy as np
from django.conf import settings
from nilearn.maskers import NiftiLabelsMasker
from nilearn.connectome import ConnectivityMeasure

class MRIProcessingError(Exception):
    pass

def extract_fc_matrix(fmri_path):
    
    atlas_path = Path(settings.ATLAS_PATH)
    if not atlas_path.is_file():
        raise MRIProcessingError(
            f"Atlas file not found: {atlas_path}. Place the Schaefer 100-parcel atlas there."
        )

    try:
        image = nib.load(str(fmri_path))
    except Exception as exc:
        raise MRIProcessingError(f"Could not read NIfTI file: {exc}") from exc

    if len(image.shape) != 4:
        raise MRIProcessingError(
            f"Expected a 4D resting-state fMRI image (X, Y, Z, time); received shape {image.shape}. "
            "A 3D structural MRI cannot be processed by this FC pipeline."
        )
    if image.shape[3] < 2:
        raise MRIProcessingError("The fMRI image must contain at least two time points.")

    try:
        masker = NiftiLabelsMasker(
            labels_img=str(atlas_path),
            standardize="zscore_sample",
            detrend=True,
        )
        time_series = masker.fit_transform(str(fmri_path))

        connectome = ConnectivityMeasure(kind="correlation")
        fc_matrix = connectome.fit_transform([time_series])[0]
    except Exception as exc:
        raise MRIProcessingError(
            "MRI-to-FC processing failed. Check that the uploaded fMRI is compatible "
            "with the Schaefer atlas and matches the preprocessing space used in training. "
            f"Details: {exc}"
        ) from exc

    fc_matrix = np.asarray(fc_matrix, dtype=np.float32)
    if fc_matrix.shape != (100, 100):
        raise MRIProcessingError(
            f"Expected a 100x100 FC matrix from the 100-parcel atlas; got {fc_matrix.shape}."
        )
    if not np.isfinite(fc_matrix).all():
        raise MRIProcessingError("FC matrix contains NaN or infinite values.")
    return fc_matrix, {
        "input_shape": list(image.shape),
        "time_points": int(image.shape[3]),
        "roi_count": int(time_series.shape[1]),
        "fc_shape": list(fc_matrix.shape),
    }

def fc_to_logistic_features(fc_matrix):
    
    upper_indices = np.triu_indices(100, k=1)
    features = fc_matrix[upper_indices].reshape(1, -1).astype(np.float32)
    if features.shape[1] != 4950:
        raise MRIProcessingError(f"Expected 4,950 features; got {features.shape[1]}.")
    return features
