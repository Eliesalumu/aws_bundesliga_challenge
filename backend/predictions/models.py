from django.db import models # type: ignore


class Prediction(models.Model):
    username = models.CharField(max_length=100)
    match_name = models.CharField(max_length=255)
    home_score = models.IntegerField()
    away_score = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)