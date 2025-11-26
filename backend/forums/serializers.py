from rest_framework import serializers
from .models import ForumCategory

class ForumCategorySerializer(serializers.ModelSerializer):
    thread_count = serializers.IntegerField(source='threads.count', read_only=True)

    class Meta:
        model = ForumCategory
        fields = ['id', 'name', 'slug', 'description', 'thread_count']  # Added 'description'
