"""
Serializers for favourites API endpoints.
"""
from rest_framework import serializers
from .models import Favourite


class FavouriteSerializer(serializers.ModelSerializer):
    """
    Serializer for Favourite model with additional computed fields.
    
    Attributes:
        username: Read-only field containing the user's username.
        game_id: The ID of the favourited game.
    """
    username = serializers.CharField(source='user.username', read_only=True)
    game_id = serializers.IntegerField(source='game')
    
    class Meta:
        model = Favourite
        fields = ['user', 'username', 'game_id']
        read_only_fields = ['username']
