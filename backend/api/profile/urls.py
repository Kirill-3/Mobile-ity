from django.urls import path
from . import views

urlpatterns = [
    path('user/profile/', views.user_profile_view, name='user_profile'),
    path('user/accessibility/', views.user_accessibility_preferences_view, name='user_accessibility'),
]