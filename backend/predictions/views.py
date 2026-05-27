import json
from django.http import JsonResponse # type: ignore
from django.views.decorators.csrf import csrf_exempt # type: ignore
from .models import Prediction


@csrf_exempt
def predictions_view(request):

    # ======================
    # GET : liste predictions
    # ======================
    if request.method == "GET":
        predictions = Prediction.objects.all().order_by("-created_at")

        data = []
        for p in predictions:
            data.append({
                "id": p.id,
                "username": p.username,
                "match_name": p.match_name,
                "home_score": p.home_score,
                "away_score": p.away_score,
                "created_at": p.created_at.strftime("%Y-%m-%d %H:%M:%S")
            })

        return JsonResponse({
            "success": True,
            "count": len(data),
            "predictions": data
        })


    # ======================
    # POST : créer prediction
    # ======================
    if request.method == "POST":

        try:
            body = json.loads(request.body)

            username = body.get("username")
            match_name = body.get("match_name")
            home_score = body.get("home_score")
            away_score = body.get("away_score")

            # validation minimale
            if not username:
                return JsonResponse({"error": "username required"}, status=400)

            if not match_name:
                return JsonResponse({"error": "match_name required"}, status=400)

            if home_score is None or away_score is None:
                return JsonResponse({"error": "scores required"}, status=400)

            prediction = Prediction.objects.create(
                username=username,
                match_name=match_name,
                home_score=home_score,
                away_score=away_score
            )

            return JsonResponse({
                "success": True,
                "prediction": {
                    "id": prediction.id,
                    "username": prediction.username,
                    "match_name": prediction.match_name,
                    "home_score": prediction.home_score,
                    "away_score": prediction.away_score,
                    "created_at": prediction.created_at.strftime("%Y-%m-%d %H:%M:%S")
                }
            })

        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)


    return JsonResponse({"error": "Method not allowed"}, status=405)