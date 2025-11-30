from django.urls import path
from .views import game_detail, add_review

urlpatterns = [
    path('games/<int:pk>/', game_detail),
    path('games/<int:pk>/reviews/', add_review),
]