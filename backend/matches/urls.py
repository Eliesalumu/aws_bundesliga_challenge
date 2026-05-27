from django.urls import path # type: ignore
from .views import events

urlpatterns = [
    path("events/", events),
]