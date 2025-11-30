from django.db import models
from backend.browse_games.models import Users

class ForumCategory(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'forum_categories'
        managed = False

    def __str__(self):
        return self.name
class ForumThread(models.Model):
    id = models.AutoField(primary_key=True)
    category = models.ForeignKey(
        ForumCategory, 
        on_delete=models.CASCADE, 
        db_column='category_id', 
        related_name='threads'
    )
    title = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True, null=True)  # <-- NEW FIELD
    created_by = models.ForeignKey(
        Users,  # <- your custom Users table
        on_delete=models.CASCADE, 
        db_column='created_by', 
        related_name='threads'
    )
    created_at = models.DateTimeField()
    last_post_at = models.DateTimeField()

    class Meta:
        db_table = 'forum_threads'
        managed = False  # keep False if you don't want Django to manage migrations

    def __str__(self):
        return self.title


class ForumPost(models.Model):
    id = models.AutoField(primary_key=True)
    thread = models.ForeignKey(
        ForumThread, 
        on_delete=models.CASCADE, 
        db_column='thread_id', 
        related_name='posts'
    )
    posted_by = models.ForeignKey(
        Users,  # <- use your custom Users table
        on_delete=models.CASCADE, 
        db_column='posted_by', 
        related_name='posts'
    )
    content = models.TextField()
    created_at = models.DateTimeField()
    updated_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        db_table = 'forum_posts'
        managed = False

    def __str__(self):
        return f"Post {self.id} by {self.posted_by}"
