from django.urls import path
from .views import GamesList

urlpatterns = [
    path('', GamesList.as_view(), name='browse-games-list'),
]
