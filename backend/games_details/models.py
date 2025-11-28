from django.db import models
from backend.browse_games.models import Users

class AccessibilityOption(models.Model):
    accessibility_id = models.AutoField(primary_key=True)
    accessibility_name = models.CharField(max_length=100, unique=True)
    
    class Meta:
        db_table = 'accessibility_options'
        managed = False
    
    def __str__(self):
        return self.accessibility_name

class Genre(models.Model):
    genre_id = models.AutoField(primary_key=True)
    genre_name = models.CharField(max_length=50, unique=True)
    
    class Meta:
        db_table = 'genres'
        managed = False
    
    def __str__(self):
        return self.genre_name

class Game(models.Model):
    id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=200)
    
    genre = models.ForeignKey(
        Genre,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        db_column="genre_id",
        related_name="games"
    )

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
    accessibility_options = models.ManyToManyField(
        AccessibilityOption,
        through='GameAccessibilityOption',
        related_name='games'
    )

    class Meta:
        db_table = 'games'
        managed = False

    def __str__(self):
        return self.title


class GameAccessibilityOption(models.Model):
    game = models.ForeignKey(Game, on_delete=models.CASCADE, db_column='game_id')
    accessibility_option = models.ForeignKey(AccessibilityOption, on_delete=models.CASCADE, db_column='accessibility_id')
    
    class Meta:
        db_table = 'game_accessibility_options'
        managed = False
        unique_together = ('game', 'accessibility_option')

# Reviews
class Review(models.Model):
    review_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(Users, on_delete=models.CASCADE, db_column='user_id')
    game = models.ForeignKey(Game, on_delete=models.CASCADE, db_column='game_id', related_name='reviews')
    rating = models.PositiveSmallIntegerField()
    review_text = models.TextField()
    review_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'reviews'
        managed = False