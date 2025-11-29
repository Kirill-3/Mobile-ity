from django.urls import path
from .views import AddFavouriteView, RemoveFavouriteView, GetFavouritesView, CheckFavouriteView

urlpatterns = [
    path('add/', AddFavouriteView.as_view(), name='add_favourite'),
    path('remove/', RemoveFavouriteView.as_view(), name='remove_favourite'),
    path('user/<int:user_id>/', GetFavouritesView.as_view(), name='get_favourites'),
    path('check/', CheckFavouriteView.as_view(), name='check_favourite'),
]
