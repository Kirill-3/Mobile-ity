from rest_framework import serializers
from .models import Game, Genre

class GameSerializer(serializers.ModelSerializer):
    accessibility_features = serializers.SerializerMethodField()
    genre_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Game
        fields = '__all__'
    
    def get_accessibility_features(self, obj):
        return [option.accessibility_name for option in obj.accessibility_options.all()]
    
    def get_genre_name(self, obj):
        if obj.genre_id:
            try:
                genre = Genre.objects.get(genre_id=obj.genre_id)
                return genre.genre_name
            except Genre.DoesNotExist:
                return None
        return None