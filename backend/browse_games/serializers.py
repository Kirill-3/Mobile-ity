from rest_framework import serializers
from .models import AccessibilityOptions, Genres, MaxPrice
from backend.games_details.models import Game

class GameSerializer(serializers.ModelSerializer):
    genre_name = serializers.SerializerMethodField()

    class Meta:
        model = Game
        fields = ['id', 'title', 'icon_url', 'accessibility_rating', 'genre_name']

    def get_genre_name(self, obj):
        return obj.genre.genre_name if obj.genre else None


class AccessibilityOptionsSerializer(serializers.ModelSerializer):
    class Meta:
        model = AccessibilityOptions
        fields = ['accessibility_id', 'accessibility_name']

class GenresSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genres
        fields = ['genre_id', 'genre_name']

class MaxPriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = MaxPrice
        fields = ['max_price']