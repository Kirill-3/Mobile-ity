"""
Models for user favourite games.
"""
from django.db import models
from backend.browse_games.models import Users


class Favourite(models.Model):
    """
    Represents a user's favourited game.
    
    Attributes:
        id (int): Primary key for the favourite entry.
        user (Users): Foreign key to the Users model.
        game (int): ID of the favourited game.
    
    Meta:
        db_table: Name of the database table.
        managed: Whether Django manages the table lifecycle.
        unique_together: Ensures a user can only favourite a game once.
    """
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='favourites', db_column='user_id')
    game = models.IntegerField(db_column='game_id')
    
    class Meta:
        db_table = 'favourited_games'
        managed = False
        unique_together = [['user', 'game']]

    def __str__(self):
        """
        Returns a string representation of the favourite.
        
        Returns:
            str: Username and game ID in format "username - Game game_id".
        """
        return f"{self.user.username} - Game {self.game}"
