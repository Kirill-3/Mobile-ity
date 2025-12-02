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
    def get(self, request):
        categories = ForumCategory.objects.all()
        serializer = ForumCategorySerializer(categories, many=True)
        return Response(serializer.data)


class ForumCategoryDetail(APIView):
    def get(self, request, slug):
        category = get_object_or_404(ForumCategory, slug=slug)
        serializer = ForumCategorySerializer(category)
        return Response(serializer.data)


class ForumThreadList(APIView):
    def get(self, request, slug):
        category = get_object_or_404(ForumCategory, slug=slug)
        threads = ForumThread.objects.filter(category=category).order_by('-last_post_at')
        serializer = ForumThreadSerializer(threads, many=True)
        return Response(serializer.data)

    def post(self, request, slug):
        category = get_object_or_404(ForumCategory, slug=slug)

        title = request.data.get("title")
        slug_field = request.data.get("slug")
        description = request.data.get("description", "")

        if not title or not slug_field:
            return Response({"error": "Title and slug are required"}, status=400)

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
        return Response(serializer.data, status=201)


class ForumThreadDetail(APIView):
    def get(self, request, slug):
        thread = get_object_or_404(ForumThread, slug=slug)
        serializer = ForumThreadDetailSerializer(thread)
        return Response(serializer.data)


class ForumPostListCreate(APIView):
    def get(self, request, slug):
        thread = get_object_or_404(ForumThread, slug=slug)
        posts = thread.posts.order_by("created_at")
        serializer = ForumPostSerializer(posts, many=True)
        return Response(serializer.data)

    def post(self, request, slug):
        thread = get_object_or_404(ForumThread, slug=slug)

        content = request.data.get("content", "").strip()
        if not content:
            return Response({"error": "Content cannot be empty"}, status=400)

        posted_by_id = request.data.get("posted_by")
        if not posted_by_id:
            return Response({"error": "posted_by is required"}, status=400)

        posted_by = Users.objects.get(pk=posted_by_id)


        post = ForumPost.objects.create(
            thread=thread,
            posted_by=posted_by,
            content=content,
            created_at=timezone.now(),
            updated_at=None
        )

        thread.last_post_at = timezone.now()
        thread.save()

        return Response(ForumPostSerializer(post).data, status=201)
