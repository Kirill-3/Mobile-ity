"""
Models for game details, including games, genres, and accessibility options.
"""
from django.db import models
from backend.browse_games.models import Users

class AccessibilityOption(models.Model):
    """
    Represents an accessibility feature that can be associated with games.
    
    Attributes:
        accessibility_id (int): Primary key for the accessibility option.
        accessibility_name (str): Name of the accessibility feature (max 100 chars).
    """
    accessibility_id = models.AutoField(primary_key=True)
    accessibility_name = models.CharField(max_length=100, unique=True)
    
    class Meta:
        db_table = 'accessibility_options'
        managed = False
    
    def __str__(self):
        return self.accessibility_name

class Genre(models.Model):
    """
    Represents a game genre category.
    
    Attributes:
        genre_id (int): Primary key for the genre.
        genre_name (str): Name of the genre (max 50 chars).
    """
    genre_id = models.AutoField(primary_key=True)
    genre_name = models.CharField(max_length=50, unique=True)
    
    class Meta:
        db_table = 'genres'
        managed = False
    
    def __str__(self):
        return self.genre_name

class Game(models.Model):
    """
    Represents a game with all its details and metadata.
    
    Attributes:
        id (int): Primary key for the game.
        title (str): Game title (max 200 chars).
        genre (Genre): Foreign key to Genre model.
        description (str): Full text description of the game.
        icon_url (str): URL to the game's icon/cover image.
        trailer_url (str): URL to the game's trailer video.
        release_date (date): Date the game was released.
        developer (str): Name of the game developer.
        price (Decimal): Price of the game (6 digits, 2 decimal places).
        age_rating (int): Age rating for the game.
        general_rating (Decimal): Average user rating (0.0-5.0).
        review_count (int): Total number of reviews.
        accessibility_rating (int): Accessibility rating (0-5).
        game_url (str): URL to purchase/download the game.
        accessibility_options (ManyToMany): Related accessibility features.
        popularity (int): Popularity score for the game, based on user interactions.
    """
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
    accessibility_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.0)
    review_count = models.IntegerField(default=0)
    game_url = models.CharField(max_length=255, blank=True, null=True)
    accessibility_options = models.ManyToManyField(
        AccessibilityOption,
        through='GameAccessibilityOption',
        related_name='games'
    )
    popularity = models.IntegerField(default=0)

    class Meta:
        db_table = 'games'
        managed = False

    def __str__(self):
        return self.title


class GameAccessibilityOption(models.Model):
    """
    Junction table linking games to their accessibility options.
    
    Attributes:
        game (Game): Foreign key to Game model.
        accessibility_option (AccessibilityOption): Foreign key to AccessibilityOption model.
    """
    game = models.ForeignKey(Game, on_delete=models.CASCADE, db_column='game_id')
    accessibility_option = models.ForeignKey(AccessibilityOption, on_delete=models.CASCADE, db_column='accessibility_id')
    
    class Meta:
        db_table = 'game_accessibility_options'
        managed = False
        unique_together = ('game', 'accessibility_option')

class GameClickTracker(models.Model):
    """
    Tracks clicks on games to measure popularity.
    
    Attributes:
        id (int): Primary key for the click record.
        user (Users): Foreign key to Users model.
        game (Game): Foreign key to Game model.
    """
    game = models.ForeignKey(Game, on_delete=models.CASCADE)
    session_key = models.CharField(max_length=40, null=True, blank=True)

    class Meta:
        db_table = 'games_details_gameclicktracker'
        managed = False
        # Ensures one session cannot spam the same game
        unique_together = ('game', 'session_key')

class Review(models.Model):
    """
    Represents a user-submitted review for a game.

    This model stores the quantitative rating and qualitative feedback provided 
    by a user for a specific game title.

    Attributes:
        review_id (AutoField): The unique primary key for the review.
        user (ForeignKey): Reference to the Users model (the author).
        game (ForeignKey): Reference to the Game model (the subject). 
                           Accessible from Game via 'reviews'.
        rating (PositiveSmallIntegerField): The numerical score given to the game.
        review_text (TextField): The written body/comment of the review.
        review_date (DateTimeField): Timestamp automatically set when the review is created.

    Meta:
        db_table (str): Maps to the existing 'reviews' table.
        managed (bool): False, indicating Django does not handle table creation/migrations.
    """
    review_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(Users, on_delete=models.CASCADE, db_column='user_id')
    game = models.ForeignKey(Game, on_delete=models.CASCADE, db_column='game_id', related_name='reviews')
    rating = models.PositiveSmallIntegerField()
    review_text = models.TextField()
    review_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'reviews'
        managed = False
