from django.contrib import admin
from django.urls import path
from django.urls import include
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
<<<<<<< HEAD
        path('api/popular-games/', include('api.populargames.urls')),
    path('api/', include('api.urls')),
=======
    path('api/popular-games/', include('backend.api.populargames.urls')),
    path('api/', include('backend.api.urls')),
    path("api/", include("backend.games_details.urls")),
    path('api/popular-games/', include('backend.api.populargames.urls')),
    path('api/browse-games/', include('backend.browse_games.urls')),
>>>>>>> 77f9bff2018959ce08c6dfd5d49d2f82b3817823
]


if settings.DEBUG:
    urlpatterns += static('/game-data/', document_root=settings.GAME_DATA_DIR)