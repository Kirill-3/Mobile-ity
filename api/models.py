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
# Create your models here.

from django.db import models

class Game(models.Model):
    id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=200)
    genre_id = models.IntegerField(null=True, blank=True)  # Foreign key is optional for now
    description = models.TextField()
    icon_url = models.CharField(max_length=255, blank=True, null=True)
    trailer_url = models.CharField(max_length=255, blank=True, null=True)
    release_date = models.DateField(blank=True, null=True)
    developer = models.CharField(max_length=50, blank=True, null=True)
    price = models.DecimalField(max_digits=6, decimal_places=2, default=0.00)
    age_rating = models.PositiveSmallIntegerField()
    general_rating = models.DecimalField(max_digits=2, decimal_places=1, default=0.0)
    review_count = models.IntegerField(default=0)
    accessibility_rating = models.PositiveSmallIntegerField(blank=True, null=True)
    game_url = models.CharField(max_length=255, blank=True, null=True)

    class Meta:
        db_table = 'games'  # matches your existing table name
        managed = False     # Django won’t create or modify this table
