from rest_framework import serializers
from .models import Game

class GameSerializer(serializers.ModelSerializer):
    accessibility_features = serializers.SerializerMethodField()
    
    class Meta:
        model = Game
        fields = '__all__'
    
    def get_accessibility_features(self, obj):
        return [option.accessibility_name for option in obj.accessibility_options.all()]