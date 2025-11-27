import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from backend.browse_games.models import Users #

@csrf_exempt 
def user_profile_view(request):
    # 1. Get user_id from URL or Body
    user_id = request.GET.get('user_id')
    
    data = {}
    # Check body for ID if not in URL
    if request.method in ["PUT", "DELETE"]:
        try:
            data = json.loads(request.body)
            if not user_id:
                user_id = data.get('user_id')
        except:
            # If body is empty or invalid JSON, we just rely on URL params
            pass

    if not user_id:
        return JsonResponse({"error": "User ID is required"}, status=400)

    # 2. Fetch the user
    try:
        user = Users.objects.get(id=user_id)
    except Users.DoesNotExist:
        return JsonResponse({"error": "User not found"}, status=404)

    # 3. GET Request: Return details
    if request.method == "GET":
        return JsonResponse({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "isAdmin": user.admin, 
        })

    # 4. PUT Request: Update details
    elif request.method == "PUT":
        new_username = data.get('username')
        new_email = data.get('email')

        if new_username and Users.objects.filter(username=new_username).exclude(id=user_id).exists():
            return JsonResponse({"error": "Username already taken"}, status=400)

        if new_email and Users.objects.filter(email=new_email).exclude(id=user_id).exists():
            return JsonResponse({"error": "Email already taken"}, status=400)

        if new_username: user.username = new_username
        if new_email: user.email = new_email
        
        user.save()
        
        return JsonResponse({
            "status": "success", 
            "message": "Profile updated successfully",
            "user": { "id": user.id, "username": user.username, "email": user.email }
        })

    # 5. DELETE Request: Remove user from database
    elif request.method == "DELETE":
        user.delete()
        return JsonResponse({"status": "success", "message": "Account deleted successfully"})
    
    return JsonResponse({"error": "Method not allowed"}, status=405)

@csrf_exempt
def user_favourites_view(request, game_id=None):
    if request.method == "GET":
        return JsonResponse([], safe=False)
    elif request.method == "DELETE":
        return JsonResponse({"status": "success", "message": "Removed from favourites"})