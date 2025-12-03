from django.apps import AppConfig

class ProfileConfig(AppConfig):
    """
    Configuration class for the Profile application.
    
    This class configures the 'backend.profile' app settings, including 
    the default auto field type for models within this app.
    """
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'backend.profile'