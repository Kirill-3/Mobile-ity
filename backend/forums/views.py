from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework import status
from django.utils import timezone


from .models import ForumCategory, ForumThread
from .serializers import ForumCategorySerializer, ForumThreadSerializer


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
    """
    GET: List all threads in a category
    POST: Create a new thread in a category
    """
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
            return Response({"error": "Title and slug are required"}, status=status.HTTP_400_BAD_REQUEST)

        # For now, we’ll use a hardcoded user until authentication is implemented
        from backend.browse_games.models import Users
        created_by = Users.objects.get(pk=1)  # replace with actual logged-in user later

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