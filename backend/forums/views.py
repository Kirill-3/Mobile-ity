from rest_framework.views import APIView
from rest_framework.response import Response
from .models import ForumCategory
from .serializers import ForumCategorySerializer

class ForumCategoryList(APIView):
    def get(self, request):
        categories = ForumCategory.objects.all()
        serializer = ForumCategorySerializer(categories, many=True)
        return Response(serializer.data)
