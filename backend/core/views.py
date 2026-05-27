from django.http import JsonResponse # type: ignore

def health(request):
    return JsonResponse({
        "status": "ok",
        "message": "Bundesliga Universe backend is running"
    })