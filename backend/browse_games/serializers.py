from rest_framework import serializers
from .models import Game

class GameSerializer(serializers.ModelSerializer):
    genre_name = serializers.SerializerMethodField()

    class Meta:
        model = Game
        fields = ['id', 'title', 'icon_url', 'accessibility_rating', 'genre_name']

    def get_genre_name(self, obj):
        return obj.genre.genre_name if obj.genre else None
