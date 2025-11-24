from rest_framework import generics, status
from rest_framework.response import Response
from django.contrib.auth.hashers import make_password
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

from .models import Users
from .serializers import UserSerializer

@method_decorator(csrf_exempt, name='dispatch')
class RegisterView(generics.CreateAPIView):
    serializer_class = UserSerializer
    queryset = Users.objects.all()

    def create(self, request, *args, **kwargs):
        data = request.data

        if Users.objects.filter(email=data.get('email')).exists():
            return Response({"error": "Email already exists"}, status=400)

        if Users.objects.filter(username=data.get('username')).exists():
            return Response({"error": "Username already exists"}, status=400)

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response({"message": "User registered successfully"}, status=201)
