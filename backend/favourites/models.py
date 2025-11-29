from django.db import models
from backend.browse_games.models import Users


class Favourite(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='favourites', db_column='user_id')
    game = models.IntegerField(db_column='game_id')
    
    class Meta:
        db_table = 'favourited_games'
        managed = False
        unique_together = [['user', 'game']]

    def __str__(self):
        return f"{self.user.username} - Game {self.game}"
