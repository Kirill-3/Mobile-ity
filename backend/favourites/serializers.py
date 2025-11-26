from rest_framework import serializers
from .models import Favorite


class FavoriteSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    game_id = serializers.IntegerField(source='game')
    
    class Meta:
        model = Favorite
        fields = ['user', 'username', 'game_id']
        read_only_fields = ['username']
