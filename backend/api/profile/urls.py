from django.urls import path
from . import views

urlpatterns = [
    # 1. Profile URL
    path('user/profile/', views.user_profile_view, name='user_profile'),

   # 2. Accessibility Preferences URL
    path('user/accessibility/', views.user_accessibility_preferences_view, name='user_accessibility'),
]