from rest_framework.views import APIView
from rest_framework.response import Response
from backend.games_details.models import Game
from .serializers import GameSerializer
import random

class PopularGamesList(APIView):
    def get(self, request):
        games = list(Game.objects.all())
        # selected_games = random.sample(games, min(len(games), 5))

        selected_games = Game.objects.filter(
        title__in=[
        "Mario Kart Tour",
        "Call of Duty: Mobile",
        "Asphalt 9: Legends",
        "Pokémon GO",
        "Coin Master"
        ]
        )   

        serializer = GameSerializer(selected_games, many=True)
        data = serializer.data

        # Prepend /game-data/ so URLs are browser-accessible
        for item in data:
            item['icon_url'] = f"/game-data/{item['icon_url']}"

        return Response(data)
