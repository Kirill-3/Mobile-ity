from django.contrib import admin
from .models import Favorite


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ['user', 'game']
    search_fields = ['user__username', 'user__email', 'game']
    ordering = ['user']
