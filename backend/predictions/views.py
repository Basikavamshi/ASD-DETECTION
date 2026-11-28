import logging
import os
import tempfile
from pathlib import Path

from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status

from .serializers import PredictionUploadSerializer
from .services.mri_processor import extract_fc_matrix, fc_to_logistic_features, MRIProcessingError
from .services.model_service import predict_with_sklearn, available_models, ModelUnavailableError
from .services.gat_service import (
    predict_with_gat,
    GATUnavailableError
)
logger = logging.getLogger(__name__)

@api_view(["GET"])
def health_check(request):
    return Response({
        "status": "success",
        "message": "ASD Detection API is running",
        "application": "Research prototype",
    })

@api_view(["GET"])
def model_list(request):
    return Response({"models": available_models()})

@api_view(["POST"])
@parser_classes([MultiPartParser, FormParser])
def predict(request):
    serializer = PredictionUploadSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(
            {"status": "error", "errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )

    uploaded_file = serializer.validated_data["fmri_file"]
    model_name = serializer.validated_data["model_name"]

    suffix = ".nii.gz" if uploaded_file.name.lower().endswith(".nii.gz") else ".nii"
    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
            for chunk in uploaded_file.chunks():
                temp_file.write(chunk)
            temp_path = temp_file.name

        fc_matrix, processing_info = extract_fc_matrix(temp_path)

        # The Logistic Regression notebook explicitly uses upper-triangle FC features.
        # The other sklearn models in that notebook also train on these same 4,950 features.
        features = fc_to_logistic_features(fc_matrix)

        
        
        if model_name == "gat":

            # GAT uses the complete FC matrix
            result = predict_with_gat(fc_matrix)

            feature_count = 100

            pipeline_name = (
                "Schaefer 100 ROI -> Pearson FC -> "
                "Top 15% Graph -> Five-fold GATv2 Ensemble"
            )

        else:

            # Traditional ML models use 4,950 FC features
            result = predict_with_sklearn(
                model_name,
                features
            )

            feature_count = features.shape[1]

            pipeline_name = (
                "Schaefer 100 ROI -> Pearson FC -> "
                "Upper Triangle 4950 Features"
            )


        return Response({
            "status": "success",
            "filename": uploaded_file.name,
            "selected_model": model_name,
            "processing": {
                "pipeline": "Schaefer-100 ROI time series -> Pearson FC",
                **processing_info,
                "feature_count": int(features.shape[1]),
            },
            "result": result,
            "notice": (
                "Research prototype output only. This is not a clinical diagnosis "
                "and must not be used for medical decisions."
            ),
        }, status=status.HTTP_200_OK)

    except MRIProcessingError as exc:
        return Response(
            {"status": "error", "message": str(exc)},
            status=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )
    except ModelUnavailableError as exc:
        return Response(
            {"status": "error", "message": str(exc)},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    except Exception as exc:
        logger.exception("Unexpected prediction error")
        return Response(
            {"status": "error", "message": "Unexpected server error. Check backend logs."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
    
    except (ModelUnavailableError, GATUnavailableError) as exc:
        return Response(
            {"status": "error", "message": str(exc)},
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )
    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
