from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
        path('api/popular-games/', include('api.populargames.urls')),
    path('api/', include('api.urls')),
]

if settings.DEBUG:
    urlpatterns += static('/game-data/', document_root=settings.GAME_DATA_DIR)