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

        # Fix icon_url to be browser-friendly
        for item in data:
            # Replace backslashes with forward slashes
            fixed_path = item['icon_url'].replace('\\', '/')
            # Add your game-data folder prefix for URL access
            item['icon_url'] = f"/game-data/{fixed_path.split('game-data/')[-1]}"

        return Response(data)
