from rest_framework import serializers
from django.conf import settings

ALLOWED_MODELS = {
    "logistic_regression",
    "svm",
    "random_forest",
    "extra_trees",
    "knn",
    "gat"
}

class PredictionUploadSerializer(serializers.Serializer):
    fmri_file = serializers.FileField()
    model_name = serializers.ChoiceField(choices=sorted(ALLOWED_MODELS))

    def validate_fmri_file(self, value):
        name = value.name.lower()
        if not (name.endswith(".nii") or name.endswith(".nii.gz")):
            raise serializers.ValidationError("Upload a NIfTI file ending in .nii or .nii.gz.")
        max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
        if value.size > max_bytes:
            raise serializers.ValidationError(
                f"File exceeds the {settings.MAX_UPLOAD_MB} MB upload limit."
            )
        return value
