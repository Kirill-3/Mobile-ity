from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator

# 1. GENRES TABLE
class Genre(models.Model):
    genre_id = models.AutoField(primary_key=True)
    genre_name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.genre_name

    class Meta:
        db_table = 'genres'  # Ensures it maps to your existing 'genres' table


# 2. GAMES TABLE (Matches your schema.sql exactly)
class Game(models.Model):
    id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=200)
    # Foreign Key to Genre (on_delete=models.SET_NULL matches your SQL 'ON DELETE SET NULL')
    genre = models.ForeignKey(Genre, on_delete=models.SET_NULL, null=True, db_column='genre_id')
    
    description = models.TextField()
    icon_url = models.CharField(max_length=255, null=True, blank=True)
    trailer_url = models.CharField(max_length=255, null=True, blank=True)
    release_date = models.DateField(null=True, blank=True)
    developer = models.CharField(max_length=50, null=True, blank=True)
    
    # Decimal(6, 2) matches your SQL
    price = models.DecimalField(max_digits=6, decimal_places=2, default=0.00)
    
    # Validators enforce the logic from your CHECK constraints
    age_rating = models.IntegerField(choices=[(3, '3'), (7, '7'), (12, '12'), (16, '16'), (18, '18')])
    
    general_rating = models.DecimalField(
        max_digits=2, decimal_places=1, default=0,
        validators=[MinValueValidator(0), MaxValueValidator(5)]
    )
    
    review_count = models.IntegerField(default=0)
    
    # This is the specific accessibility column you asked for
    accessibility_rating = models.IntegerField(
        null=True, blank=True,
        validators=[MinValueValidator(0), MaxValueValidator(5)]
    )
    
    game_url = models.CharField(max_length=255, null=True, blank=True)

    def __str__(self):
        return self.title

    class Meta:
        db_table = 'games'