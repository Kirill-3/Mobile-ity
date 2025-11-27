from django.urls import path
from .views import GamesList, AccessibilityOptionsList

urlpatterns = [
    path('', GamesList.as_view(), name='browse-games-list'),
    path('accessibility-options/', AccessibilityOptionsList.as_view(), name='accessibility-options-list'),
]
