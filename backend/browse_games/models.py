from django.db import models


class Users(models.Model):
    """
    Represents a user of the platform.

    Attributes:
        username (str): Unique username of the user (max 150 chars).
        email (str): Unique email address of the user.
        password_hash (str): Hashed password for authentication.
        date_joined (datetime): Timestamp when the user account was created.
        admin (bool): Flag indicating if the user has admin privileges.
    """
    username = models.CharField(max_length=150, unique=True)
    email = models.EmailField(unique=True)
    password_hash = models.CharField(max_length=255)
    date_joined = models.DateTimeField(auto_now_add=True)
    admin = models.BooleanField(default=False)

    class Meta:
        db_table = 'users'
        managed = False    

class AccessibilityOptions(models.Model):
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
    
class Genres(models.Model):
    """
    Represents a genre/category of games.

    Attributes:
        genre_id (int): Primary key for the genre.
        genre_name (str): Name of the genre (max 100 chars).
    """
    genre_id = models.AutoField(primary_key=True)
    genre_name = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'genres'
        managed = False

    def __str__(self):
        return self.genre_name
    
class MaxPrice(models.Model):
    """
    Represents the maximum price filter for games.

    Attributes:
        max_price (Decimal): Maximum price value allowed (10 digits, 2 decimal places).
    """
    max_price = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        db_table = 'max_price'
        managed = False
