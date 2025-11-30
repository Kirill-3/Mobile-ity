"""
Django app configuration for the favourites module.
"""
from django.apps import AppConfig


class FavouritesConfig(AppConfig):
    """
    Configuration class for the favourites Django application.
    
    Attributes:
        default_auto_field: Specifies the type of auto-created primary key fields.
        name: The full Python path to the application.
    """
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'backend.favourites'
