from django.test import TestCase, Client
from django.urls import reverse
from datetime import date
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from backend.games_details.models import (Game, Genre, GameClickTracker, Review, AccessibilityOption,GameAccessibilityOption)
from .serializers import GameSerializer, AccessibilityOptionsSerializer
from backend.browse_games.models import Users

# Force Django to create test tables for ALL models
Game._meta.managed = True
Genre._meta.managed = True
GameClickTracker._meta.managed = True
Review._meta.managed = True
AccessibilityOption._meta.managed = True
GameAccessibilityOption._meta.managed = True
Users._meta.managed = True

class PopularityTrackingTest(TestCase):
    def setUp(self):
        self.client = Client()
        self.genre = Genre.objects.create(genre_name="Test Strategy")
        
        self.game = Game.objects.create(
            title="Clash Royal",
            genre=self.genre,
            description="A test description.",
            age_rating=12,
            popularity=0,
            price=0.00,
            accessibility_rating=0.0,
            review_count=0
        )
        self.url = reverse('track-popularity', args=[self.game.id])

    def test_popularity_increments_on_first_click(self):
        response = self.client.post(self.url)
        self.game.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.game.popularity, 1)

    def test_popularity_does_not_increment_twice_for_same_session(self):
        self.client.post(self.url)
        response = self.client.post(self.url)
        self.game.refresh_from_db()
        self.assertEqual(self.game.popularity, 1)
        self.assertEqual(response.json()['status'], 'ignored')

    def test_different_sessions_increment_score_independently(self):
        Client().post(self.url)
        Client().post(self.url)
        self.game.refresh_from_db()
        self.assertEqual(self.game.popularity, 2)


class GameListFilterSortTest(TestCase):
    def setUp(self):
        self.client = Client()
        self.list_url = reverse('browse-games-list')

        self.action = Genre.objects.create(genre_name="Action")
        self.rpg = Genre.objects.create(genre_name="RPG")

        # Create Options (Using Plural Class)
        self.blind_support = AccessibilityOption.objects.create(accessibility_name="Blindness Support")
        self.deaf_support = AccessibilityOption.objects.create(accessibility_name="Deafness Support")

        # Create Games
        self.game_a = Game.objects.create(
            title="Cyber Action",
            genre=self.action,
            price=60.00,
            release_date=date(2023, 1, 1),
            popularity=100,
            accessibility_rating=4.5,
            age_rating=18,
            description="Future action",
            review_count=10
        )
        
        # Link using Plural Junction Table
        GameAccessibilityOption.objects.create(game=self.game_a, accessibility_option=self.blind_support)

        self.game_b = Game.objects.create(
            title="Retro RPG",
            genre=self.rpg,
            price=10.00,
            release_date=date(2010, 1, 1),
            popularity=5,
            accessibility_rating=2.0,
            age_rating=7,
            description="Classic fun",
            review_count=5
        )
        GameAccessibilityOption.objects.create(game=self.game_b, accessibility_option=self.deaf_support)

        self.game_c = Game.objects.create(
            title="Action Hero 2",
            genre=self.action,
            price=30.00,
            release_date=date(2015, 6, 1),
            popularity=50,
            accessibility_rating=3.0,
            age_rating=12,
            description="Sequel",
            review_count=20
        )

    # --- FILTER TESTS ---

    def test_search_by_title(self):
        response = self.client.get(self.list_url, {'search': 'Hero'})
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['title'], "Action Hero 2")

    def test_filter_by_genre(self):
        response = self.client.get(self.list_url, {'genre': 'Action'})
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(len(data), 2)

    def test_filter_by_accessibility(self):
        # NOTE: Ensure your View logic handles 'accessibility' vs 'accessibility_options'
        response = self.client.get(self.list_url, {'accessibility': 'Blindness Support'})
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['title'], "Cyber Action")

    def test_filter_by_price_range(self):
        response = self.client.get(self.list_url, {'min_price': 0, 'max_price': 20})
        data = response.json()
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['title'], "Retro RPG")

    # --- SORT TESTS ---

    def test_sort_price_low_to_high(self):
        response = self.client.get(self.list_url, {'sorting_criteria': 'price_asc'})
        data = response.json()
        self.assertEqual(data[0]['title'], "Retro RPG")

    def test_sort_price_high_to_low(self):
        response = self.client.get(self.list_url, {'sorting_criteria': 'price_desc'})
        data = response.json()
        self.assertEqual(data[0]['title'], "Cyber Action")

    def test_sort_popularity_desc(self):
        response = self.client.get(self.list_url, {'sorting_criteria': 'popularity_desc'})
        data = response.json()
        self.assertEqual(data[0]['title'], "Cyber Action")

    def test_sort_date_newest(self):
        response = self.client.get(self.list_url, {'sorting_criteria': 'date_desc'})
        data = response.json()
        self.assertEqual(data[0]['title'], "Cyber Action")


class BrowseGamesModelsTests(TestCase):
    """
    Unit tests for the Game, Genre, and AccessibilityOption models.

    Ensures that objects are created correctly, string representations
    work as expected, and relationships between models are properly set.
    """
    def setUp(self):
        """
        Set up test data including a genre, an accessibility option, and a game.
        """
        self.genre = Genre.objects.create(genre_name='Action')
        self.accessibility_option = AccessibilityOption.objects.create(accessibility_name='Subtitles')
        self.game = Game.objects.create(
            title='Test Game',
            genre=self.genre,
            description='A test game description',
            price=9.99,
            age_rating=12,
            accessibility_rating=4.5,
            review_count=10,
            popularity=5
        )
        self.game.accessibility_options.add(self.accessibility_option)

    def test_game_creation(self):
        """
        Test that the Game instance is created correctly with all fields
        and related accessibility options.
        """
        self.assertEqual(self.game.title, 'Test Game')
        self.assertEqual(self.game.genre.genre_name, 'Action')
        self.assertIn(self.accessibility_option, self.game.accessibility_options.all())
        self.assertEqual(str(self.game), 'Test Game')

    def test_genre_str(self):
        """
        Test string representation of the Genre model.
        """
        self.assertEqual(str(self.genre), 'Action')

    def test_accessibility_option_str(self):
        """
        Test string representation of the AccessibilityOption model.
        """
        self.assertEqual(str(self.accessibility_option), 'Subtitles')

class BrowseGamesAPITests(APITestCase):
    """
    API tests for game browsing endpoints including games, genres,
    and accessibility options.
    """
    def setUp(self):
        """
        Set up test data and API client.
        """
        self.client = APIClient()
        self.genre = Genre.objects.create(genre_name='Adventure')
        self.accessibility_option = AccessibilityOption.objects.create(accessibility_name='Colorblind Mode')
        self.game = Game.objects.create(
            title='Adventure Game',
            genre=self.genre,
            description='Fun adventure',
            price=19.99,
            age_rating=10,
            accessibility_rating=5.0,
            review_count=5,
            popularity=8
        )
        self.game.accessibility_options.add(self.accessibility_option)

    def test_list_games(self):
        """
        Test that the API endpoint for listing games returns a 200 OK
        and contains the correct game data.
        """
        url = reverse('browse-games-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('Adventure Game', str(response.data))

    def test_list_accessibility_options(self):
        """
        Test that the API endpoint for listing accessibility options returns a 200 OK
        and includes the test accessibility option.
        """
        url = reverse('accessibility-options-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('Colorblind Mode', str(response.data))

    def test_list_genres(self):
        """
        Test that the API endpoint for listing genres returns a 200 OK
        and includes the test genre.
        """
        url = reverse('genres-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('Adventure', str(response.data))

class BrowseGamesSerializerTests(TestCase):
    """
    Tests for the GameSerializer ensuring fields are serialized correctly
    and computed fields such as genre_name are returned as expected.
    """
    def setUp(self):
        """
        Set up test data including a genre, accessibility option, and a game.
        """
        self.genre = Genre.objects.create(genre_name='RPG')
        self.accessibility_option = AccessibilityOption.objects.create(accessibility_name='Subtitles')
        self.game = Game.objects.create(
            title='RPG Game',
            genre=self.genre,
            description='Role-playing game',
            price=29.99,
            age_rating=15,
            accessibility_rating=4.0,
            review_count=12,
            popularity=10
        )
        self.game.accessibility_options.add(self.accessibility_option)

    def test_game_serializer_fields(self):
        """
        Test that the GameSerializer correctly serializes the game title
        and the computed genre_name field.
        """
        serializer = GameSerializer(self.game)
        data = serializer.data
        self.assertEqual(data['title'], 'RPG Game')
        self.assertEqual(data['genre_name'], 'RPG')
