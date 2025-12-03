from django.urls import path
from . import views

"""
URL Configuration for the Profile application.

This module defines the API endpoints for managing user profiles
and specific accessibility preferences.

Routes:
- user/profile/ : Handles generic user profile operations (GET, PUT, DELETE).
- user/accessibility/ : Handles fetching and saving user accessibility options.
"""

urlpatterns = [
    path('user/profile/', views.user_profile_view, name='user_profile'),
    path('user/accessibility/', views.user_accessibility_preferences_view, name='user_accessibility'),
]