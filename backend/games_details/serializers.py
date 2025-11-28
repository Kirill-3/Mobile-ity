from rest_framework import serializers
from .models import Game, Genre, Review

# Reviews
class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Review
        fields = ['review_id', 'username', 'rating', 'review_text', 'review_date']

class GameSerializer(serializers.ModelSerializer):
    accessibility_features = serializers.SerializerMethodField()
    genre_name = serializers.SerializerMethodField()
    reviews = ReviewSerializer(many=True, read_only=True)
    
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
