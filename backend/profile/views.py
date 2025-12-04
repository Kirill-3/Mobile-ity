import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from backend.browse_games.models import Users
from django.db import connection

"""
views.py
API endpoints for the Profile application.

This module handles:
1. Basic User Profile management (Fetch, Update, Delete).
2. Accessibility Preference management (Fetch, Update) using direct SQL for the junction table.
"""

@csrf_exempt 
def user_profile_view(request):
    """
    Handles CRUD operations for the User Profile.

    Supported Methods:
    - GET: Retrieves user details (ID, username, email, admin status).
    - PUT: Updates username and email. Checks for unique constraints before saving.
    - DELETE: Permanently deletes the user account.

    Args:
        request (HttpRequest): The HTTP request object. 
                               Expects 'user_id' in GET params or JSON body.

    Returns:
        JsonResponse: success message with data or error message with status code.
    """
    user_id = request.GET.get('user_id')
    
    data = {}
    if request.method in ["PUT", "DELETE"]:
        try:
            data = json.loads(request.body)
            # Fallback: if user_id wasn't in GET, check body
            if not user_id:
                user_id = data.get('user_id')
        except:
            pass

    if not user_id:
        return JsonResponse({"error": "User ID is required"}, status=400)
    try:
        user = Users.objects.get(id=user_id)
    except Users.DoesNotExist:
        return JsonResponse({"error": "User not found"}, status=404)
    
    if request.method == "GET":
        return JsonResponse({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "isAdmin": user.admin, 
        })
    elif request.method == "PUT":
        new_username = data.get('username')
        new_email = data.get('email')

        # Check for uniqueness conflicts excluding the current user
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
    elif request.method == "DELETE":
        user.delete()
        return JsonResponse({"status": "success", "message": "Account deleted successfully"})
    
    return JsonResponse({"error": "Method not allowed"}, status=405)

@csrf_exempt
def user_accessibility_preferences_view(request):
    """
    Manages the specific accessibility options selected by a user.
    
    This view interacts directly with the 'user_accessibility_options' junction table
    using raw SQL execution to manage the Many-to-Many relationship.

    Supported Methods:
    - GET: Returns a list of accessibility_ids currently selected by the user.
    - POST: Updates the user's preferences by wiping existing entries and inserting new ones.

    Args:
        request (HttpRequest): The HTTP request object. Expects 'user_id'.

    Returns:
        JsonResponse: object containing 'selected_ids' list or success message.
    """
    user_id = request.GET.get('user_id')
    if request.method == "POST":
        try:
            body_data = json.loads(request.body)
            if not user_id:
                user_id = body_data.get('user_id')
        except:
            pass

    if not user_id:
        return JsonResponse({"error": "User ID is required"}, status=400)
    
    if not Users.objects.filter(id=user_id).exists():
        return JsonResponse({"error": "User not found"}, status=404)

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

    elif request.method == "POST":
        try:
            data = json.loads(request.body)
            new_selected_ids = data.get('accessibility_ids', [])
            
            # Use a transaction-like approach: Clear old options -> Add new options
            with connection.cursor() as cursor:
                cursor.execute(
                    "DELETE FROM user_accessibility_options WHERE user_id = %s", 
                    [user_id]
                )
                
                if new_selected_ids:
                    # Create bulk insert query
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