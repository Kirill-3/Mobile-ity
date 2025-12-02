import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from backend.browse_games.models import Users
from django.db import connection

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
def user_accessibility_preferences_view(request):
    user_id = request.GET.get('user_id')

    # Handle POST body for user_id if not in URL
    if request.method == "POST":
        try:
            body_data = json.loads(request.body)
            if not user_id:
                user_id = body_data.get('user_id')
        except:
            pass

    if not user_id:
        return JsonResponse({"error": "User ID is required"}, status=400)

    # Verify user exists
    if not Users.objects.filter(id=user_id).exists():
        return JsonResponse({"error": "User not found"}, status=404)

    # Retrieve selected options
    if request.method == "GET":
        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    "SELECT accessibility_id FROM user_accessibility_options WHERE user_id = %s", 
                    [user_id]
                )
                rows = cursor.fetchall()
                selected_ids = [row[0] for row in rows]
            return JsonResponse({"selected_ids": selected_ids}, safe=False)
        except Exception as e:
            print(f"Error fetching accessibility: {e}")
            return JsonResponse({"error": "Database error"}, status=500)

    # Update options
    elif request.method == "POST":
        try:
            data = json.loads(request.body)
            new_selected_ids = data.get('accessibility_ids', [])
            
            with connection.cursor() as cursor:
                # 1. Clear existing options for this user
                cursor.execute(
                    "DELETE FROM user_accessibility_options WHERE user_id = %s", 
                    [user_id]
                )
                
                # 2. Insert new selections
                if new_selected_ids:
                    placeholders = ", ".join(["(%s, %s)"] * len(new_selected_ids))
                    sql = f"INSERT INTO user_accessibility_options (user_id, accessibility_id) VALUES {placeholders}"
                    params = []
                    for acc_id in new_selected_ids:
                        params.extend([user_id, acc_id])
                    
                    cursor.execute(sql, params)

            return JsonResponse({"message": "Accessibility preferences saved successfully"})

        except Exception as e:
            print(f"Error saving accessibility: {e}")
            return JsonResponse({"error": str(e)}, status=500)

    return JsonResponse({"error": "Method not allowed"}, status=405)