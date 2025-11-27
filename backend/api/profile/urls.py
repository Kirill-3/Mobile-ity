from django.urls import path
from . import views

urlpatterns = [
    # 1. Profile URL
    path('user/profile/', views.user_profile_view, name='user_profile'),

    # 2. Favourites URLs (Add these!)
    path('user/favourites/', views.user_favourites_view, name='user_favourites'),
    path('user/favourites/<int:game_id>/', views.user_favourites_view, name='user_favourites_delete'),
]
