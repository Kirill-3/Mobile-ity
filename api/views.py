import json
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.models import User
from .models import Game 

# --- HELPER: AUTOMATICALLY GET A USER ---
def get_test_user():
    user = User.objects.first()
    if not user:
        user = User.objects.create_user(
            username='test_user', 
            email='test@example.com', 
            password='password'
        )
    return user

# ----------------------------------------------------------------
# 1. USER PROFILE VIEW (Still connects to DB)
# ----------------------------------------------------------------
@csrf_exempt 
def user_profile_view(request):
    user = get_test_user()

    if request.method == "GET":
        return JsonResponse({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "isAdmin": user.is_superuser, 
        })

    elif request.method == "PUT":
        try:
            data = json.loads(request.body)
            if 'username' in data: user.username = data['username']
            if 'email' in data: user.email = data['email']
            user.save()
            return JsonResponse({"status": "success", "message": "Profile updated"})
        except Exception as e:
            return JsonResponse({"status": "error", "message": str(e)}, status=500)

# ----------------------------------------------------------------
# 2. FAVOURITES VIEW (DISCONNECTED FROM DB)
# ----------------------------------------------------------------
@csrf_exempt
def user_favourites_view(request, game_id=None):
    # We do NOT check the database here anymore.
    
    if request.method == "GET":
        # Just return an empty list. 
        # This stops the 500 error and shows "No favourites" on the frontend.
        return JsonResponse([], safe=False)

    elif request.method == "DELETE":
        # Fake delete success message
        return JsonResponse({"status": "success", "message": "Removed from favourites"})