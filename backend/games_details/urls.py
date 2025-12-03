from django.urls import path
from .views import game_detail, track_game_popularity, add_review
urlpatterns = [
    path('games/<int:pk>/', game_detail),
    path('games/<int:game_id>/track-popularity/', track_game_popularity),
    path('games/<int:pk>/reviews/', add_review, name='add_review'),
]