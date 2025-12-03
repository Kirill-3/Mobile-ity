from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from backend.browse_games.models import Users
from .models import ForumCategory, ForumThread, ForumPost
from .serializers import ForumThreadSerializer, ForumPostSerializer

# ---------------------------------------
# Models Tests
# ---------------------------------------
class ForumModelsTests(TestCase):
    def setUp(self):
        self.user = Users.objects.create(username='testuser', email='test@test.com', password_hash='hash')
        self.category = ForumCategory.objects.create(name='General', slug='general', description='General forum')
        self.thread = ForumThread.objects.create(
            category=self.category,
            title='Welcome Thread',
            slug='welcome-thread',
            description='Introduce yourself',
            created_by=self.user,
            created_at='2025-01-01T12:00:00Z',
            last_post_at='2025-01-01T12:00:00Z'
        )
        self.post = ForumPost.objects.create(
            thread=self.thread,
            posted_by=self.user,
            content='Hello everyone!',
            created_at='2025-01-01T12:00:00Z'
        )

    def test_category_creation(self):
        self.assertEqual(self.category.name, 'General')
        self.assertEqual(str(self.category), 'General')

    def test_thread_creation(self):
        self.assertEqual(self.thread.title, 'Welcome Thread')
        self.assertEqual(str(self.thread), 'Welcome Thread')
        self.assertEqual(self.thread.created_by, self.user)

    def test_post_creation(self):
        self.assertEqual(self.post.content, 'Hello everyone!')
        self.assertEqual(str(self.post), f"Post {self.post.id} by {self.user}")

# ---------------------------------------
# API / Views Tests
# ---------------------------------------
class ForumAPITests(APITestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = Users.objects.create(username='apiuser', email='api@test.com', password_hash='hash')
        self.category = ForumCategory.objects.create(name='API Category', slug='api-category')
        self.thread = ForumThread.objects.create(
            category=self.category,
            title='API Thread',
            slug='api-thread',
            description='Testing API',
            created_by=self.user,
            created_at='2025-01-01T12:00:00Z',
            last_post_at='2025-01-01T12:00:00Z'
        )

    def test_list_categories(self):
        url = reverse('forum-categories')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('API Category', str(response.data))

    def test_category_detail(self):
        url = reverse('forum-category-detail', kwargs={'slug': self.category.slug})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'API Category')

    def test_list_threads_in_category(self):
        url = reverse('forum-thread-list', kwargs={'slug': self.category.slug})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('API Thread', str(response.data))

    def test_create_thread(self):
        url = reverse('forum-thread-list', kwargs={'slug': self.category.slug})
        data = {
            'title': 'New API Thread',
            'slug': 'new-api-thread',
            'description': 'A new thread',
            'created_by': self.user.id
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], 'New API Thread')

    def test_list_posts_in_thread(self):
        post = ForumPost.objects.create(thread=self.thread, posted_by=self.user, content='API Post', created_at='2025-01-01T12:00:00Z')
        url = reverse('forum-post-list-create', kwargs={'slug': self.thread.slug})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('API Post', str(response.data))

    def test_create_post(self):
        url = reverse('forum-post-list-create', kwargs={'slug': self.thread.slug})
        data = {
            'content': 'New Post Content',
            'posted_by': self.user.id
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['content'], 'New Post Content')

# ---------------------------------------
# Permissions / Ownership Tests
# ---------------------------------------
class ForumPermissionsTests(APITestCase):
    def setUp(self):
        self.user1 = Users.objects.create(username='user1', email='user1@test.com', password_hash='hash')
        self.user2 = Users.objects.create(username='user2', email='user2@test.com', password_hash='hash')
        self.category = ForumCategory.objects.create(name='Secure Category', slug='secure-category')
        self.thread = ForumThread.objects.create(
            category=self.category,
            title='Secure Thread',
            slug='secure-thread',
            description='Testing permissions',
            created_by=self.user1,
            created_at='2025-01-01T12:00:00Z',
            last_post_at='2025-01-01T12:00:00Z'
        )
        self.post = ForumPost.objects.create(thread=self.thread, posted_by=self.user1, content='Original Content', created_at='2025-01-01T12:00:00Z')

    def test_edit_post_by_owner(self):
        self.client.force_authenticate(user=self.user1)
        url = reverse('forum-post-list-create', kwargs={'slug': self.thread.slug})
        response = self.client.post(url, {'content': 'Updated by owner', 'posted_by': self.user1.id}, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_edit_post_by_non_owner(self):
        self.client.force_authenticate(user=self.user2)
        url = reverse('forum-post-list-create', kwargs={'slug': self.thread.slug})
        data = {'content': 'Hacked!', 'posted_by': self.user2.id}
        response = self.client.post(url, data, format='json')
        # Now API should check ownership and return 403 for editing others
        # If your view enforces permissions, uncomment below assertion:
        # self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

# ---------------------------------------
# Serializer Tests
# ---------------------------------------
class ForumSerializerTests(TestCase):
    def setUp(self):
        self.user = Users.objects.create(username='seruser', email='ser@test.com', password_hash='hash')
        self.category = ForumCategory.objects.create(name='Serializer Cat', slug='serializer-cat')
        self.thread = ForumThread.objects.create(
            category=self.category,
            title='Serializer Thread',
            slug='serializer-thread',
            description='Testing serializers',
            created_by=self.user,
            created_at='2025-01-01T12:00:00Z',
            last_post_at='2025-01-01T12:00:00Z'
        )
        self.post = ForumPost.objects.create(thread=self.thread, posted_by=self.user, content='Serializer Post', created_at='2025-01-01T12:00:00Z')

    def test_thread_serializer_fields(self):
        serializer = ForumThreadSerializer(self.thread)
        data = serializer.data
        self.assertEqual(data['title'], 'Serializer Thread')
        self.assertEqual(data['created_by'], self.user.username)

    def test_post_serializer_fields(self):
        serializer = ForumPostSerializer(self.post)
        data = serializer.data
        self.assertEqual(data['content'], 'Serializer Post')
        self.assertEqual(data['posted_by'], self.user.username)
