from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q
from backend.games_details.models import Game
from backend.games_details.serializers import GameSerializer
from .models import AccessibilityOptions
from .serializers import AccessibilityOptionsSerializer

class GamesList(APIView):
    def get(self, request):
        search = request.GET.get('search', '').strip()
        qs = Game.objects.all()

        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(genre__genre_name__icontains=search)
            )

        serializer = GameSerializer(qs, many=True)
        data = serializer.data

        # Ensure frontend can load icons via static URL prefix if needed
        for item in data:
            if item.get('icon_url'):
                # If your DB stores a relative path like "icons/foo.png", this makes it consistent.
                if not item['icon_url'].startswith('/'):
                    item['icon_url'] = f"/game-data/{item['icon_url']}"
                # If it already contains a leading slash, we leave it (so "/game-data/foo.png" stays).
        return Response(data)
    
class AccessibilityOptionsList(APIView):
    def get(self, request):
        options = AccessibilityOptions.objects.all()
        serializer = AccessibilityOptionsSerializer(options, many=True)
        return Response(serializer.data)
