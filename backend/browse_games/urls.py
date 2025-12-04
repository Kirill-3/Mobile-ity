"""
URL patterns for the Browse Games API.

Provides endpoints to list games, accessibility options, genres,
and the maximum price filter.
"""

from django.urls import path
from .views import GamesList, AccessibilityOptionsList, GenresList, MaxPrice

urlpatterns = [
    path('', GamesList.as_view(), name='browse-games-list'),
    path('accessibility-options/', AccessibilityOptionsList.as_view(), name='accessibility-options-list'),
    path('genres/', GenresList.as_view(), name='genres-list'),
    path('max-price/', MaxPrice.as_view(), name='max-price'),
]