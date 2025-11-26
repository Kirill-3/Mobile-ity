from rest_framework import serializers
from backend.games_details.models import Game


class GameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = ['id', 'title', 'icon_url']
