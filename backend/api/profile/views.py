import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from backend.browse_games.models import Users  # Import your actual custom User model

@csrf_exempt 
def user_profile_view(request):
    # 1. Try to get user_id from the URL
    user_id = request.GET.get('user_id')
    
    if request.method == "PUT" and not user_id:
        try:
            body_data = json.loads(request.body)
            user_id = body_data.get('user_id')
        except:
            pass

    if not user_id:
        return JsonResponse({"error": "User ID is required"}, status=400)

    # 2. Fetch the real user from the database
    try:
        user = Users.objects.get(id=user_id)
    except Users.DoesNotExist:
        return JsonResponse({"error": "User not found"}, status=404)

    # 3. GET: Return the specific user's details
    if request.method == "GET":
        return JsonResponse({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "isAdmin": user.admin, 
        })

    # 4. PUT: Update the specific user's details
    elif request.method == "PUT":
        try:
            data = json.loads(request.body)
            if 'username' in data: user.username = data['username']
            if 'email' in data: user.email = data['email']
            user.save()
            return JsonResponse({"status": "success", "message": "Profile updated"})
        except Exception as e:
            return JsonResponse({"status": "error", "message": str(e)}, status=500)
    
    return JsonResponse({"error": "Method not allowed"}, status=405)

@csrf_exempt
def user_favourites_view(request, game_id=None):
    if request.method == "GET":
        return JsonResponse([], safe=False)
    elif request.method == "DELETE":
        return JsonResponse({"status": "success", "message": "Removed from favourites"})