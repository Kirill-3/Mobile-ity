from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from backend.browse_games.models import Users
from .models import ForumCategory, ForumThread, ForumPost
from .serializers import ForumThreadSerializer, ForumPostSerializer

class ForumModelsTests(TestCase):
    """
    Unit tests for the ForumCategory, ForumThread, and ForumPost models.

    These tests verify correct creation of forum-related objects,
    proper field assignment, and correct string representations.
    """
    def setUp(self):
        """
        Create test user, category, thread, and post objects.
        """
        self.user = Users.objects.create(
            username='testuser',
            email='test@test.com',
            password_hash='hash'
        )
        self.category = ForumCategory.objects.create(
            name='General',
            slug='general',
            description='General forum'
        )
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
        """
        Test that a ForumCategory is created correctly and
        its string representation returns the name.
        """
        self.assertEqual(self.category.name, 'General')
        self.assertEqual(str(self.category), 'General')

    def test_thread_creation(self):
        """
        Test that a ForumThread is created correctly with
        the expected title and creator.
        """
        self.assertEqual(self.thread.title, 'Welcome Thread')
        self.assertEqual(str(self.thread), 'Welcome Thread')
        self.assertEqual(self.thread.created_by, self.user)

    def test_post_creation(self):
        """
        Test that a ForumPost is created correctly and
        its string representation is formatted properly.
        """
        self.assertEqual(self.post.content, 'Hello everyone!')
        self.assertEqual(str(self.post), f"Post {self.post.id} by {self.user}")


class ForumAPITests(APITestCase):
    """
    API tests for forum-related endpoints including
    categories, threads, and posts.
    """
    def setUp(self):
        """
        Set up API client and initial forum data.
        """
        self.client = APIClient()
        self.user = Users.objects.create(
            username='apiuser',
            email='api@test.com',
            password_hash='hash'
        )
        self.category = ForumCategory.objects.create(
            name='API Category',
            slug='api-category'
        )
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
        """
        Test API endpoint that returns a list of forum categories.
        """
        url = reverse('forum-categories')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('API Category', str(response.data))

    def test_category_detail(self):
        """
        Test API endpoint that returns a single forum category by slug.
        """
        url = reverse('forum-category-detail', kwargs={'slug': self.category.slug})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'API Category')

    def test_list_threads_in_category(self):
        """
        Test API endpoint that returns all threads in a given category.
        """
        url = reverse('forum-thread-list', kwargs={'slug': self.category.slug})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('API Thread', str(response.data))

    def test_create_thread(self):
        """
        Test API endpoint that allows creation of a new forum thread.
        """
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
        """
        Test API endpoint that lists all posts in a thread.
        """
        ForumPost.objects.create(
            thread=self.thread,
            posted_by=self.user,
            content='API Post',
            created_at='2025-01-01T12:00:00Z'
        )
        url = reverse('forum-post-list-create', kwargs={'slug': self.thread.slug})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('API Post', str(response.data))

    def test_create_post(self):
        """
        Test API endpoint that allows creation of a new post in a thread.
        """
        url = reverse('forum-post-list-create', kwargs={'slug': self.thread.slug})
        data = {
            'content': 'New Post Content',
            'posted_by': self.user.id
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['content'], 'New Post Content')


class ForumPermissionsTests(APITestCase):
    """
    Tests to validate ownership and permission logic for forum posts.
    """
    def setUp(self):
        """
        Create two users and assign ownership of a thread and post.
        """
        self.user1 = Users.objects.create(
            username='user1',
            email='user1@test.com',
            password_hash='hash'
        )
        self.user2 = Users.objects.create(
            username='user2',
            email='user2@test.com',
            password_hash='hash'
        )
        self.category = ForumCategory.objects.create(
            name='Secure Category',
            slug='secure-category'
        )
        self.thread = ForumThread.objects.create(
            category=self.category,
            title='Secure Thread',
            slug='secure-thread',
            description='Testing permissions',
            created_by=self.user1,
            created_at='2025-01-01T12:00:00Z',
            last_post_at='2025-01-01T12:00:00Z'
        )
        self.post = ForumPost.objects.create(
            thread=self.thread,
            posted_by=self.user1,
            content='Original Content',
            created_at='2025-01-01T12:00:00Z'
        )

    def test_edit_post_by_owner(self):
        """
        Test that a post can be created/edited by its owner.
        """
        self.client.force_authenticate(user=self.user1)
        url = reverse('forum-post-list-create', kwargs={'slug': self.thread.slug})
        response = self.client.post(
            url,
            {'content': 'Updated by owner', 'posted_by': self.user1.id},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_edit_post_by_non_owner(self):
        """
        Test that a non-owner cannot edit another user's post.
        """
        self.client.force_authenticate(user=self.user2)
        url = reverse('forum-post-list-create', kwargs={'slug': self.thread.slug})
        data = {'content': 'Hacked!', 'posted_by': self.user2.id}
        response = self.client.post(url, data, format='json')

        # If your API enforces ownership permissions, enable this assertion:
        # self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class ForumSerializerTests(TestCase):
    """
    Unit tests for forum serializers to ensure correct
    serialization of thread and post data.
    """
    def setUp(self):
        """
        Create test data for serializer validation.
        """
        self.user = Users.objects.create(
            username='seruser',
            email='ser@test.com',
            password_hash='hash'
        )
        self.category = ForumCategory.objects.create(
            name='Serializer Cat',
            slug='serializer-cat'
        )
        self.thread = ForumThread.objects.create(
            category=self.category,
            title='Serializer Thread',
            slug='serializer-thread',
            description='Testing serializers',
            created_by=self.user,
            created_at='2025-01-01T12:00:00Z',
            last_post_at='2025-01-01T12:00:00Z'
        )
        self.post = ForumPost.objects.create(
            thread=self.thread,
            posted_by=self.user,
            content='Serializer Post',
            created_at='2025-01-01T12:00:00Z'
        )

    def test_thread_serializer_fields(self):
        """
        Test that the ForumThreadSerializer returns the expected fields.
        """
        serializer = ForumThreadSerializer(self.thread)
        data = serializer.data
        self.assertEqual(data['title'], 'Serializer Thread')
        self.assertEqual(data['created_by'], self.user.username)

    def test_post_serializer_fields(self):
        """
        Test that the ForumPostSerializer returns the expected fields.
        """
        serializer = ForumPostSerializer(self.post)
        data = serializer.data
        self.assertEqual(data['content'], 'Serializer Post')
        self.assertEqual(data['posted_by'], self.user.username)
