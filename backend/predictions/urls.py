from django.urls import path # type: ignore
from .views import predictions_view

urlpatterns = [
    path("predictions/", predictions_view),
]