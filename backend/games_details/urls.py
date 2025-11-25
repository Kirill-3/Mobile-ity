from django.urls import path
from .views import game_detail

urlpatterns = [
    path('games/<int:pk>/', game_detail),
]