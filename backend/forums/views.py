from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework import status
from django.utils import timezone

from .models import ForumCategory, ForumThread, Users, ForumPost
from .serializers import (
    ForumCategorySerializer,
    ForumThreadSerializer,
    ForumThreadDetailSerializer,
    ForumPostSerializer
)


class ForumCategoryList(APIView):
    """
    API endpoint to retrieve a list of all forum categories.
    """
    def get(self, request):
        """
        Returns all forum categories.

        Returns:
            Response: List of serialized forum categories.
        """
        categories = ForumCategory.objects.all()
        serializer = ForumCategorySerializer(categories, many=True)
        return Response(serializer.data)


class ForumCategoryDetail(APIView):
    """
    API endpoint to retrieve details of a single forum category by slug.
    """
    def get(self, request, slug):
        """
        Retrieve a specific forum category.

        Args:
            slug (str): Slug of the forum category.

        Returns:
            Response: Serialized forum category data.
        """
        category = get_object_or_404(ForumCategory, slug=slug)
        serializer = ForumCategorySerializer(category)
        return Response(serializer.data)


class ForumThreadList(APIView):
    """
    API endpoint to list and create forum threads within a category.
    """
    def get(self, request, slug):
        """
        Retrieve all threads within a specific category.

        Args:
            slug (str): Slug of the forum category.

        Returns:
            Response: List of serialized forum threads ordered by most recent activity.
        """
        category = get_object_or_404(ForumCategory, slug=slug)
        threads = ForumThread.objects.filter(category=category).order_by('-last_post_at')
        serializer = ForumThreadSerializer(threads, many=True)
        return Response(serializer.data)

    def post(self, request, slug):
        """
        Create a new forum thread within a given category.

        Required Fields:
            title (str): Title of the thread.
            slug (str): URL-friendly slug for the thread.
            created_by (int): ID of the user creating the thread.

        Optional Fields:
            description (str): Description of the thread.

        Returns:
            Response: Serialized newly created thread object.
        """
        category = get_object_or_404(ForumCategory, slug=slug)

        title = request.data.get("title")
        slug_field = request.data.get("slug")
        description = request.data.get("description", "")

        if not title or not slug_field:
            return Response(
                {"error": "Title and slug are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user_id = request.data.get("created_by")
        created_by = Users.objects.get(pk=user_id)

        now = timezone.now()

        thread = ForumThread.objects.create(
            category=category,
            title=title,
            slug=slug_field,
            description=description,
            created_by=created_by,
            created_at=now,
            last_post_at=now
        )

        serializer = ForumThreadSerializer(thread)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ForumThreadDetail(APIView):
    """
    API endpoint to retrieve detailed information about a single forum thread,
    including all associated posts.
    """
    def get(self, request, slug):
        """
        Retrieve a forum thread by its slug.

        Args:
            slug (str): Slug of the forum thread.

        Returns:
            Response: Serialized forum thread with nested posts.
        """
        thread = get_object_or_404(ForumThread, slug=slug)
        serializer = ForumThreadDetailSerializer(thread)
        return Response(serializer.data)


class ForumPostListCreate(APIView):
    """
    API endpoint to list and create posts within a specific forum thread.
    """
    def get(self, request, slug):
        """
        Retrieve all posts in a given forum thread.

        Args:
            slug (str): Slug of the forum thread.

        Returns:
            Response: List of serialized forum posts ordered by creation date.
        """
        thread = get_object_or_404(ForumThread, slug=slug)
        posts = thread.posts.order_by("created_at")
        serializer = ForumPostSerializer(posts, many=True)
        return Response(serializer.data)

    def post(self, request, slug):
        """
        Create a new post within a forum thread.

        Required Fields:
            content (str): Body text of the post.
            posted_by (int): ID of the user creating the post.

        Returns:
            Response: Serialized newly created forum post.
        """
        thread = get_object_or_404(ForumThread, slug=slug)

        content = request.data.get("content", "").strip()
        if not content:
            return Response(
                {"error": "Content cannot be empty"},
                status=status.HTTP_400_BAD_REQUEST
            )

        posted_by_id = request.data.get("posted_by")
        if not posted_by_id:
            return Response(
                {"error": "posted_by is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        posted_by = Users.objects.get(pk=posted_by_id)

        post = ForumPost.objects.create(
            thread=thread,
            posted_by=posted_by,
            content=content,
            created_at=timezone.now(),
            updated_at=None
        )

        # Update thread's last activity timestamp
        thread.last_post_at = timezone.now()
        thread.save()

        return Response(
            ForumPostSerializer(post).data,
            status=status.HTTP_201_CREATED
        )
