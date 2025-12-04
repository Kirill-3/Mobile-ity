from django.db import models
from backend.browse_games.models import Users


class ForumCategory(models.Model):
    """
    Represents a category within the discussion forum.

    Categories are used to group related forum threads under a common topic.

    Attributes:
        id (int): Primary key for the forum category.
        name (str): Unique name of the category (max 100 chars).
        slug (str): URL-friendly unique identifier for the category.
        description (str): Optional detailed description of the category.
    """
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
    """
    Represents a discussion thread within a forum category.

    Each thread belongs to a specific category and is created by a user.
    Threads may contain multiple forum posts.

    Attributes:
        id (int): Primary key for the forum thread.
        category (ForumCategory): Foreign key linking the thread to a category.
        title (str): Title of the thread (max 255 chars).
        slug (str): URL-friendly unique identifier for the thread.
        description (str): Optional description providing context for the thread.
        created_by (Users): User who created the thread.
        created_at (datetime): Timestamp when the thread was created.
        last_post_at (datetime): Timestamp of the most recent post in the thread.
    """
    id = models.AutoField(primary_key=True)
    category = models.ForeignKey(
        ForumCategory,
        on_delete=models.CASCADE,
        db_column='category_id',
        related_name='threads'
    )
    title = models.CharField(max_length=255)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True, null=True)
    created_by = models.ForeignKey(
        Users,
        on_delete=models.CASCADE,
        db_column='created_by',
        related_name='threads'
    )
    created_at = models.DateTimeField()
    last_post_at = models.DateTimeField()

    class Meta:
        db_table = 'forum_threads'
        managed = False  

    def __str__(self):
        return self.title


class ForumPost(models.Model):
    """
    Represents an individual post within a forum thread.

    Each post is authored by a user and belongs to a specific thread.

    Attributes:
        id (int): Primary key for the forum post.
        thread (ForumThread): Foreign key linking the post to a forum thread.
        posted_by (Users): User who authored the post.
        content (str): Text content of the post.
        created_at (datetime): Timestamp when the post was created.
        updated_at (datetime): Optional timestamp for the last update to the post.
    """
    id = models.AutoField(primary_key=True)
    thread = models.ForeignKey(
        ForumThread,
        on_delete=models.CASCADE,
        db_column='thread_id',
        related_name='posts'
    )
    posted_by = models.ForeignKey(
        Users,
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
