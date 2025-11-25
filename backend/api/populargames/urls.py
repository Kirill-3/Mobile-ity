from django.urls import path
from .views import PopularGamesList

urlpatterns = [
    path('', PopularGamesList.as_view(), name='popular-games-list'),
]
