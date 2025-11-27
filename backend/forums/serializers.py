from rest_framework import serializers
from .models import ForumCategory, ForumThread, ForumPost
from backend.browse_games.models import Users

class ForumCategorySerializer(serializers.ModelSerializer):
    thread_count = serializers.IntegerField(source='threads.count', read_only=True)

    class Meta:
        model = ForumCategory
        fields = ['id', 'name', 'slug', 'description', 'thread_count'] 
        
    def get_thread_count(self, obj):
        return obj.threads.count()

# Serializes ForumThread with username of creator
class ForumThreadSerializer(serializers.ModelSerializer):
    created_by = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = ForumThread
        fields = ['id', 'title', 'slug', 'description', 'created_by', 'created_at', 'last_post_at']

# Serializes ForumPost with username of poster
class ForumPostSerializer(serializers.ModelSerializer):
    posted_by = serializers.CharField(source='posted_by.username', read_only=True)
    
    class Meta:
        model = ForumPost
        fields = ['id', 'thread', 'posted_by', 'content', 'created_at', 'updated_at']

class ForumThreadDetailSerializer(serializers.ModelSerializer):
    created_by = serializers.CharField(source='created_by.username', read_only=True)
    posts = ForumPostSerializer(many=True, read_only=True)

    class Meta:
        model = ForumThread
        fields = [
            'id', 'title', 'slug', 'description', 
            'created_by', 'created_at', 'last_post_at',
            'posts'
        ]