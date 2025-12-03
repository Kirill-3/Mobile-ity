from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from backend.games_details.models import Game, Genre, AccessibilityOption
from .serializers import GameSerializer, AccessibilityOptionsSerializer

# ---------------------------------------
# Models Tests
# ---------------------------------------
class BrowseGamesModelsTests(TestCase):
    def setUp(self):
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
        self.assertEqual(self.game.title, 'Test Game')
        self.assertEqual(self.game.genre.genre_name, 'Action')
        self.assertIn(self.accessibility_option, self.game.accessibility_options.all())
        self.assertEqual(str(self.game), 'Test Game')

    def test_genre_str(self):
        self.assertEqual(str(self.genre), 'Action')

    def test_accessibility_option_str(self):
        self.assertEqual(str(self.accessibility_option), 'Subtitles')


# ---------------------------------------
# API / Views Tests
# ---------------------------------------
class BrowseGamesAPITests(APITestCase):
    def setUp(self):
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
        url = reverse('browse-games-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('Adventure Game', str(response.data))

    def test_list_accessibility_options(self):
        url = reverse('accessibility-options-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('Colorblind Mode', str(response.data))

    def test_list_genres(self):
        url = reverse('genres-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('Adventure', str(response.data))



# ---------------------------------------
# Serializer Tests
# ---------------------------------------
class BrowseGamesSerializerTests(TestCase):
    def setUp(self):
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
        serializer = GameSerializer(self.game)
        data = serializer.data
        self.assertEqual(data['title'], 'RPG Game')
        self.assertEqual(data['genre_name'], 'RPG')
