from django.db import models

class Users(models.Model):
    username = models.CharField(max_length=150, unique=True)
    email = models.EmailField(unique=True)
    password_hash = models.CharField(max_length=255)
    date_joined = models.DateTimeField(auto_now_add=True)
    admin = models.BooleanField(default=False)

    class Meta:
        db_table = 'users'
        managed = False    

class AccessibilityOptions(models.Model):
    accessibility_name = models.CharField(max_length=100)

    class Meta:
        db_table = 'accessibility_option'
        managed = False