from django.db import models
from backend.browse_games.models import Users


class Favorite(models.Model):
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='favorites')
    game_id = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'game_id')
        db_table = 'favorites'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - Game {self.game_id}"
