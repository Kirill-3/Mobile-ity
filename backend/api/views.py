from rest_framework import generics, status
from rest_framework.response import Response
from django.contrib.auth.hashers import make_password
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework.views import APIView
from django.contrib.auth.hashers import check_password
from .serializers import UserSerializer
from django.contrib.auth import get_user_model, login
from django.http import JsonResponse

from backend.browse_games.models import Users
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
    
@method_decorator(csrf_exempt, name='dispatch')
class LoginView(APIView):
    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")

        if not email or not password:
            return Response({"error": "Email and password required"}, status=status.HTTP_400_BAD_REQUEST)

        # Find user in custom Users table
        try:
            user = Users.objects.get(email=email)
        except Users.DoesNotExist:
            return Response({"error": "Invalid email or password"}, status=status.HTTP_400_BAD_REQUEST)

        # Verify password
        if not check_password(password, user.password_hash):
            return Response({"error": "Invalid email or password"}, status=status.HTTP_400_BAD_REQUEST)

        # Set session data
        request.session['user_id'] = user.id
        request.session['username'] = user.username
        request.session['email'] = user.email
        request.session.set_expiry(1209600)  # 2 weeks

        return Response({
            "message": "Login successful",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email
            }
        }, status=status.HTTP_200_OK)

# ------------------------------
# Protected Profile View
# ------------------------------
def profile_view(request):
    user_id = request.session.get('user_id')
    username = request.session.get('username')
    email = request.session.get('email')

    if not user_id:
        return JsonResponse({"error": "Not logged in"}, status=401)

    return JsonResponse({
        "id": user_id,
        "username": username,
        "email": email
    })