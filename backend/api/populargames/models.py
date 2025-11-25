from django.db import models

class Game(models.Model):
    title = models.CharField(max_length=200)
    icon_url = models.URLField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
