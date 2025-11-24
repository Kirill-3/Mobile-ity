from django.db import models

class Genre(models.Model):
    name = models.CharField(max_length=100)
    
    def __str__(self):
        return self.name

class Game(models.Model):
    title = models.CharField(max_length=255)
    genre = models.ForeignKey("Genre", on_delete=models.CASCADE)
    description = models.TextField()
    icon_url = models.CharField(max_length=255)
    trailer_url = models.CharField(max_length=255)
    release_date = models.DateField()
    developer = models.CharField(max_length=255)
    price = models.DecimalField(max_digits=6, decimal_places=2)
    age_rating = models.IntegerField()
    general_rating = models.FloatField()
    review_count = models.IntegerField()
    accessibility_rating = models.FloatField()
    game_url = models.CharField(max_length=255)

    def __str__(self):
        return self.title