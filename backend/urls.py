from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include([
        path('', include('backend.api.urls')),
        path('', include('backend.games_details.urls')),
        path('', include('backend.profile.urls')),
        path('popular-games/', include('backend.api.populargames.urls')),
        path('browse-games/', include('backend.browse_games.urls')),
        path('profile/', include('backend.profile.urls')),
        path('favourites/', include('backend.favourites.urls')),
        path('forums/', include("backend.forums.urls")),
    ])),
]

if settings.DEBUG:
    urlpatterns += static('/game-data/', document_root=settings.GAME_DATA_DIR)