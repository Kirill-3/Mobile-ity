from rest_framework import serializers
from .models import Favorite


class FavoriteSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Favorite
        fields = ['id', 'user', 'username', 'game_id', 'created_at']
        read_only_fields = ['id', 'created_at', 'username']
