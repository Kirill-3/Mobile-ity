from rest_framework import serializers
from .models import ForumCategory, ForumThread, ForumPost
from backend.browse_games.models import Users


class ForumCategorySerializer(serializers.ModelSerializer):
    """
    Serializer for the ForumCategory model.

    Includes a computed field that returns the number of threads
    associated with each forum category.

    Fields:
        id (int): Primary key of the category.
        name (str): Name of the category.
        slug (str): URL-friendly identifier.
        description (str): Optional description of the category.
        thread_count (int): Read-only count of threads in the category.
    """
    thread_count = serializers.IntegerField(source='threads.count', read_only=True)

    class Meta:
        model = ForumCategory
        fields = ['id', 'name', 'slug', 'description', 'thread_count'] 
        
    def get_thread_count(self, obj):
        """
        Returns the number of threads associated with the category.

        Args:
            obj (ForumCategory): Category instance.

        Returns:
            int: Total thread count.
        """
        return obj.threads.count()


class ForumThreadSerializer(serializers.ModelSerializer):
    """
    Serializer for the ForumThread model.

    Serializes thread data along with the username of the user
    who created the thread.

    Fields:
        id (int): Primary key of the thread.
        title (str): Thread title.
        slug (str): URL-friendly identifier.
        description (str): Optional thread description.
        created_by (str): Username of the thread creator.
        created_at (datetime): Timestamp of when the thread was created.
        last_post_at (datetime): Timestamp of the most recent post.
    """
    created_by = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = ForumThread
        fields = ['id', 'title', 'slug', 'description', 'created_by', 'created_at', 'last_post_at']


class ForumPostSerializer(serializers.ModelSerializer):
    """
    Serializer for the ForumPost model.

    Serializes forum post data along with the username of the author.

    Fields:
        id (int): Primary key of the post.
        thread (int): ID of the thread the post belongs to.
        posted_by (str): Username of the post author.
        content (str): Body content of the post.
        created_at (datetime): Timestamp when the post was created.
        updated_at (datetime): Timestamp when the post was last updated.
    """
    posted_by = serializers.CharField(source='posted_by.username', read_only=True)
    
    class Meta:
        model = ForumPost
        fields = ['id', 'thread', 'posted_by', 'content', 'created_at', 'updated_at']


class ForumThreadDetailSerializer(serializers.ModelSerializer):
    """
    Detailed serializer for the ForumThread model.

    Extends the basic thread serializer by including all related posts
    in the thread.

    Fields:
        id (int): Primary key of the thread.
        title (str): Thread title.
        slug (str): URL-friendly identifier.
        description (str): Optional thread description.
        created_by (str): Username of the thread creator.
        created_at (datetime): Timestamp when the thread was created.
        last_post_at (datetime): Timestamp of the most recent post.
        posts (list[ForumPost]): List of serialized posts in the thread.
    """
    created_by = serializers.CharField(source='created_by.username', read_only=True)
    posts = ForumPostSerializer(many=True, read_only=True)

    class Meta:
        model = ForumThread
        fields = [
            'id', 'title', 'slug', 'description', 
            'created_by', 'created_at', 'last_post_at',
            'posts'
        ]
