from django.db import models
from backend.browse_games.models import Users, AccessibilityOptions

"""
models.py
This module defines the database models for the user profile application.
It primarily focuses on linking users to their specific accessibility preferences.
"""

class UserAccessibilityOption(models.Model):
    """
    Represents a many-to-many relationship between Users and AccessibilityOptions.
    
    This model acts as a junction (intermediary) table that stores which accessibility 
    needs a specific user has selected.

    Attributes:
        user (ForeignKey): Reference to the Users model.
        accessibility (ForeignKey): Reference to the AccessibilityOptions model.
    """
    user = models.ForeignKey(Users, on_delete=models.CASCADE, db_column='user_id')
    accessibility = models.ForeignKey(AccessibilityOptions, on_delete=models.CASCADE, db_column='accessibility_id')

    class Meta:
        """
        Metadata options for the UserAccessibilityOption model.
        
        Configurations:
            db_table: Maps to the existing database table 'user_accessibility_options'.
            managed: False indicates that Django will not create or modify this table's schema 
                     (useful for legacy databases or tables managed by other applications).
            unique_together: Ensures a user cannot be linked to the same accessibility option twice.
        """
        db_table = 'user_accessibility_options'
        managed = False
        unique_together = (('user', 'accessibility'),)