# backend/games_details/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Game
from .serializers import GameSerializer

class GamesList(APIView):
    def get(self, request):
        games = Game.objects.all()  # Get all games
        serializer = GameSerializer(games, many=True)
        data = serializer.data

        # If icon_url is relative in the DB, prepend a base path for frontend
        for item in data:
            if item['icon_url']:
                item['icon_url'] = f"/game-data/{item['icon_url']}"  # optional

        return Response(data)
