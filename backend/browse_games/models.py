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
    accessibility_id = models.AutoField(primary_key=True)
    accessibility_name = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'accessibility_options'
        managed = False

    def __str__(self):
        return self.accessibility_name
    
class Genres(models.Model):
    genre_id = models.AutoField(primary_key=True)
    genre_name = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'genres'
        managed = False

    def __str__(self):
        return self.genre_name
    
class MaxPrice(models.Model):
    max_price = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        db_table = 'max_price'
        managed = False