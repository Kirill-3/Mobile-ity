"""
Django admin configuration for the favourites module.
"""
from django.contrib import admin
from .models import Favourite


@admin.register(Favourite)
class FavouriteAdmin(admin.ModelAdmin):
    """
    Admin interface configuration for the Favourite model.
    
    Attributes:
        list_display: Fields to display in the admin list view.
        search_fields: Fields that can be searched in the admin interface.
        ordering: Default ordering for the list view.
    """
    list_display = ['user', 'game']
    search_fields = ['user__username', 'user__email', 'game']
    ordering = ['user']
