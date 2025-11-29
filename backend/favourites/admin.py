from django.contrib import admin
from .models import Favourite


@admin.register(Favourite)
class FavouriteAdmin(admin.ModelAdmin):
    list_display = ['user', 'game']
    search_fields = ['user__username', 'user__email', 'game']
    ordering = ['user']
