"""
Unit and integration tests for the game details API endpoints using mocks.
"""
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch, MagicMock


class GameDetailsUnitTests(TestCase):
    """Unit tests for game details functionality."""
    
    def setUp(self):
        """Set up test client and test data."""
        self.client = APIClient()
        self.game_id = 1
    
    @patch('backend.games_details.views.Game.objects.prefetch_related')
    def test_get_game_details_success(self, mock_prefetch):
        """Test retrieving game details successfully."""
        mock_game = MagicMock()
        mock_game.id = self.game_id
        mock_game.title = 'Test Game'
        mock_game.description = 'A test game description'
        mock_game.price = 9.99
        mock_game.developer = 'Test Developer'
        mock_game.age_rating = 12
        
        mock_prefetch.return_value.get.return_value = mock_game
        
        url = reverse('game_detail', kwargs={'pk': self.game_id})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('title', response.data)
    
    @patch('backend.games_details.views.Game.objects.prefetch_related')
    def test_get_game_details_not_found(self, mock_prefetch):
        """Test retrieving non-existent game."""
        from django.core.exceptions import ObjectDoesNotExist
        mock_prefetch.return_value.get.side_effect = ObjectDoesNotExist()
        
        url = reverse('game_detail', kwargs={'pk': 9999})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data['error'], 'Game not found')
    
    @patch('backend.games_details.views.Game.objects.prefetch_related')
    def test_get_game_details_with_accessibility_features(self, mock_prefetch):
        """Test game details includes accessibility features."""
        mock_game = MagicMock()
        mock_game.id = self.game_id
        mock_game.title = 'Accessible Game'
        
        mock_option1 = MagicMock()
        mock_option1.accessibility_name = 'Subtitles'
        mock_option2 = MagicMock()
        mock_option2.accessibility_name = 'Colorblind Mode'
        
        mock_game.accessibility_options.all.return_value = [mock_option1, mock_option2]
        mock_prefetch.return_value.get.return_value = mock_game
        
        url = reverse('game_detail', kwargs={'pk': self.game_id})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)


class GameDetailsIntegrationTests(TestCase):
    """Integration tests for game details workflows using mocks."""
    
    def setUp(self):
        """Set up test client and test data."""
        self.client = APIClient()
        self.game_id = 1
    
    @patch('backend.games_details.serializers.Genre.objects.get')
    @patch('backend.games_details.views.Game.objects.prefetch_related')
    def test_complete_game_details_with_genre(self, mock_prefetch, mock_genre_get):
        """Test retrieving complete game details with genre."""
        mock_genre = MagicMock()
        mock_genre.genre_id = 1
        mock_genre.genre_name = 'Action'
        mock_genre_get.return_value = mock_genre
        
        mock_game = MagicMock()
        mock_game.id = self.game_id
        mock_game.title = 'Complete Game'
        mock_game.description = 'Full description'
        mock_game.genre_id = 1
        mock_game.price = 19.99
        mock_game.developer = 'Test Studio'
        mock_game.age_rating = 16
        mock_game.accessibility_rating = 4
        mock_game.review_count = 100
        mock_game.accessibility_options.all.return_value = []
        
        mock_prefetch.return_value.get.return_value = mock_game
        
        url = reverse('game_detail', kwargs={'pk': self.game_id})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('title', response.data)
    
    @patch('backend.games_details.views.Game.objects.prefetch_related')
    def test_game_details_with_multiple_accessibility_options(self, mock_prefetch):
        """Test game with multiple accessibility features."""
        mock_game = MagicMock()
        mock_game.id = self.game_id
        mock_game.title = 'Very Accessible Game'
        mock_game.genre_id = None
        
        mock_options = []
        for i, name in enumerate(['Subtitles', 'Colorblind Mode', 'One-handed Play', 'Remappable Controls']):
            mock_option = MagicMock()
            mock_option.accessibility_name = name
            mock_options.append(mock_option)
        
        mock_game.accessibility_options.all.return_value = mock_options
        mock_prefetch.return_value.get.return_value = mock_game
        
        url = reverse('game_detail', kwargs={'pk': self.game_id})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
    
    @patch('backend.games_details.serializers.Genre.objects.get')
    @patch('backend.games_details.views.Game.objects.prefetch_related')
    def test_game_with_missing_genre(self, mock_prefetch, mock_genre_get):
        """Test game details when genre doesn't exist."""
        from django.core.exceptions import ObjectDoesNotExist
        mock_genre_get.side_effect = ObjectDoesNotExist()
        
        mock_game = MagicMock()
        mock_game.id = self.game_id
        mock_game.title = 'Game Without Valid Genre'
        mock_game.genre_id = 999
        mock_game.accessibility_options.all.return_value = []
        
        mock_prefetch.return_value.get.return_value = mock_game
        
        url = reverse('game_detail', kwargs={'pk': self.game_id})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
