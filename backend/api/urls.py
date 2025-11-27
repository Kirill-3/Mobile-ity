from django.urls import path
<<<<<<< HEAD:api/urls.py
from . import views

urlpatterns = [
    # 1. Profile URL
    path('user/profile/', views.user_profile_view, name='user_profile'),

    # 2. Favourites URLs (Add these!)
    path('user/favourites/', views.user_favourites_view, name='user_favourites'),
    path('user/favourites/<int:game_id>/', views.user_favourites_view, name='user_favourites_delete'),
]
=======
from .views import RegisterView
from .views import LoginView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path("login/", LoginView.as_view(), name="login"),
]
>>>>>>> 77f9bff2018959ce08c6dfd5d49d2f82b3817823:backend/api/urls.py
