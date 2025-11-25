from django.urls import path
from . import views

urlpatterns = [
    # for account page
    path('user/profile/', views.user_profile_view, name='user_profile'),
    path('user/favorites/', views.user_favorites_view, name='user_favorites'),
    path('user/favorites/<int:game_id>/', views.user_favorites_view, name='user_favorites_delete'),
]