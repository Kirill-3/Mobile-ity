from rest_framework.views import APIView
from rest_framework.response import Response
from api.models import Game
from .serializers import GameSerializer
import random

class PopularGamesList(APIView):
    def get(self, request):
        games = list(Game.objects.all())
        selected_games = random.sample(games, min(len(games), 5))
        serializer = GameSerializer(selected_games, many=True)
        data = serializer.data

        # Prepend /game-data/ so URLs are browser-accessible
        for item in data:
            item['icon_url'] = f"/game-data/{item['icon_url']}"

        return Response(data)
