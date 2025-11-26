from django.db import models
from backend.browse_games.models import Users


class Favorite(models.Model):
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='favorites', db_column='user_id', primary_key=True)
    game = models.IntegerField(db_column='game_id')
    
    class Meta:
        db_table = 'favourited_games'
        managed = False  

    def __str__(self):
        return f"{self.user.username} - Game {self.game}"
