from django.urls import path
from .views import AddFavoriteView, RemoveFavoriteView, GetFavoritesView, CheckFavoriteView

urlpatterns = [
    path('add/', AddFavoriteView.as_view(), name='add_favorite'),
    path('remove/', RemoveFavoriteView.as_view(), name='remove_favorite'),
    path('user/<int:user_id>/', GetFavoritesView.as_view(), name='get_favorites'),
    path('check/', CheckFavoriteView.as_view(), name='check_favorite'),
]
