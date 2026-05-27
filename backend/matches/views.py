import json
from pathlib import Path

from django.http import JsonResponse  # type: ignore
from django.conf import settings  # type: ignore


def events(request):
    file_path = Path(settings.BASE_DIR) / "data" / "mock_match.json"

    # sécurité: vérifier existence du fichier
    if not file_path.is_file():
        return JsonResponse(
            {
                "error": "mock_match.json not found",
                "path_checked": str(file_path)
            },
            status=404
        )

    try:
        with open(file_path, "r", encoding="utf-8") as file:
            data = json.load(file)

    except json.JSONDecodeError:
        return JsonResponse(
            {
                "error": "Invalid JSON format"
            },
            status=500
        )

    return JsonResponse(data, safe=False)