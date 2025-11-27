from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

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
        serializer = ForumCategoryDetailSerializer(category)
        return Response(serializer.data)


class ForumThreadList(APIView):
    def get(self, request, slug):
        category = get_object_or_404(ForumCategory, slug=slug)
        threads = ForumThread.objects.filter(category=category).order_by('-last_post_at')
        serializer = ForumThreadSerializer(threads, many=True)
        return Response(serializer.data)
