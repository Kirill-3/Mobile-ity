from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from backend.games_details.models import Game, Genre, AccessibilityOption
from .serializers import GameSerializer, AccessibilityOptionsSerializer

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
