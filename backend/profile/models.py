from django.db import models
from backend.browse_games.models import Users, AccessibilityOptions

class UserAccessibilityOption(models.Model):
    user = models.ForeignKey(Users, on_delete=models.CASCADE, db_column='user_id')
    accessibility = models.ForeignKey(AccessibilityOptions, on_delete=models.CASCADE, db_column='accessibility_id')

    class Meta:
        db_table = 'user_accessibility_options'
        managed = False
        unique_together = (('user', 'accessibility'),)