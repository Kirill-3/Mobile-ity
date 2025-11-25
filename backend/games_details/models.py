from django.db import models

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
    genre_id = models.IntegerField(null=True, blank=True)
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

    class Meta:
        db_table = 'games'
        managed = False

    def __str__(self):
        return self.title