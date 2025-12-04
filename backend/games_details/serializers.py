"""
Serializers for game details API endpoints.
"""
from rest_framework import serializers
from .models import Game, Genre, Review

class ReviewSerializer(serializers.ModelSerializer):
    """
    Serializer for the Review model.

    This serializer handles the validation and serialization of review data.
    It includes a custom read-only field to flatten the related User object,
    exposing just the username for frontend display purposes.

    Attributes:
        username (CharField): Read-only field that fetches the 'username' from the related User model.
    """
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Review
        fields = ['review_id', 'username', 'rating', 'review_text', 'review_date']

class GameSerializer(serializers.ModelSerializer):
    """
    Serializer for Game model with additional computed fields.
    
    Attributes:
        accessibility_features: List of accessibility feature names for the game.
        genre_name: Name of the game's genre.
    """
    accessibility_features = serializers.SerializerMethodField()
    genre_name = serializers.SerializerMethodField()
    reviews = ReviewSerializer(many=True, read_only=True)
    
    class Meta:
        model = Game        
        fields = '__all__'
    
    def get_accessibility_features(self, obj):
        """
        Returns a list of accessibility feature names for the game.
        
        Args:
            obj (Game): The game instance being serialized.
            
        Returns:
            list: List of accessibility feature names.
        """
        return [option.accessibility_name for option in obj.accessibility_options.all()]
    
    def get_genre_name(self, obj):
        """
        Returns the name of the game's genre.
        
        Args:
            obj (Game): The game instance being serialized.
            
        Returns:
            str or None: Genre name if exists, None otherwise.
        """
        if obj.genre_id:
            try:
                genre = Genre.objects.get(genre_id=obj.genre_id)
                return genre.genre_name
            except Genre.DoesNotExist:
                return None
        return None
