from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health_check, name="health"),
    path("models/", views.model_list, name="models"),
    path("predict/", views.predict, name="predict"),
]
