from rest_framework import serializers
from .models import AccessibilityOptions, Genres, MaxPrice
from backend.games_details.models import Game

class GameSerializer(serializers.ModelSerializer):
    """
    Serializer for the Game model.

    Provides a simplified representation of a game including its title, icon,
    accessibility rating, and genre name.

    Attributes:
        genre_name (str): Read-only field derived from the related Genre model.
    """
    genre_name = serializers.SerializerMethodField()

    class Meta:
        model = Game
        fields = ['id', 'title', 'icon_url', 'accessibility_rating', 'genre_name']

    def get_genre_name(self, obj):
        """
        Retrieves the name of the genre associated with the game.

        Args:
            obj (Game): Instance of the Game model.

        Returns:
            str or None: The genre name if a genre is assigned, else None.
        """
        return obj.genre.genre_name if obj.genre else None


class AccessibilityOptionsSerializer(serializers.ModelSerializer):
    """
    Serializer for the AccessibilityOptions model.

    Provides a representation of a game's accessibility features.

    Fields:
        accessibility_id (int): Primary key of the accessibility option.
        accessibility_name (str): Name of the accessibility feature.
    """
    class Meta:
        model = AccessibilityOptions
        fields = ['accessibility_id', 'accessibility_name']


class GenresSerializer(serializers.ModelSerializer):
    """
    Serializer for the Genres model.

    Represents the categories or genres of games.

    Fields:
        genre_id (int): Primary key of the genre.
        genre_name (str): Name of the genre.
    """
    class Meta:
        model = Genres
        fields = ['genre_id', 'genre_name']


class MaxPriceSerializer(serializers.ModelSerializer):
    """
    Serializer for the MaxPrice model.

    Represents the maximum price filter for querying games.

    Fields:
        max_price (Decimal): Maximum price allowed.
    """
    class Meta:
        model = MaxPrice
        fields = ['max_price']
