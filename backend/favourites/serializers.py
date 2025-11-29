from rest_framework import serializers
from .models import Favourite


class FavouriteSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    game_id = serializers.IntegerField(source='game')
    
    class Meta:
        model = Favourite
        fields = ['user', 'username', 'game_id']
        read_only_fields = ['username']
