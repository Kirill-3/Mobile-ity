"""
Unit and integration tests for the favourites API endpoints using mocks.
"""
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from unittest.mock import patch, MagicMock


class FavouritesUnitTests(TestCase):
    """Unit tests for favourites functionality."""
    
    def setUp(self):
        """Set up test client and test data."""
        self.client = APIClient()
        self.user_id = 1
        self.game_id = 1
    
    @patch('backend.favourites.views.Users.objects.get')
    def test_add_favourite_missing_fields(self, mock_get_user):
        """Test adding favourite with missing required fields."""
        url = reverse('add_favourite')
        
        response = self.client.post(url, {'user_id': self.user_id}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)
        
        response = self.client.post(url, {'game_id': self.game_id}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)
    
    @patch('backend.favourites.views.Users.objects.get')
    def test_add_favourite_user_not_found(self, mock_get_user):
        """Test adding favourite with non-existent user."""
        from django.core.exceptions import ObjectDoesNotExist
        mock_get_user.side_effect = ObjectDoesNotExist()
        
        url = reverse('add_favourite')
        response = self.client.post(url, {
            'user_id': 99999,
            'game_id': self.game_id
        }, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data['error'], 'User not found')
    
    @patch('backend.favourites.views.Favourite.objects.get')
    def test_remove_favourite_not_found(self, mock_get_favourite):
        """Test removing a favourite that doesn't exist."""
        from django.core.exceptions import ObjectDoesNotExist
        mock_get_favourite.side_effect = ObjectDoesNotExist()
        
        url = reverse('remove_favourite')
        response = self.client.delete(url, {
            'user_id': self.user_id,
            'game_id': 999
        }, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data['error'], 'Favourite not found')
    
    def test_check_favourite_missing_params(self):
        """Test checking favourite with missing query parameters."""
        url = reverse('check_favourite')
        
        response = self.client.get(url, {'user_id': self.user_id})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        
        response = self.client.get(url, {'game_id': self.game_id})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class FavouritesIntegrationTests(TestCase):
    """Integration tests for complete favourites workflows using mocks."""
    
    def setUp(self):
        """Set up test client and test data."""
        self.client = APIClient()
        self.user_id = 1
        self.game_id = 1
    
    @patch('backend.favourites.views.Favourite.objects.filter')
    @patch('backend.favourites.views.Favourite.objects.create')
    @patch('backend.favourites.views.Users.objects.get')
    def test_add_and_check_favourite_workflow(self, mock_get_user, mock_create, mock_filter):
        """Test workflow of adding and checking a favourite."""
        mock_user = MagicMock()
        mock_user.id = self.user_id
        mock_user.username = 'testuser'
        mock_get_user.return_value = mock_user
        
        mock_filter.return_value.exists.return_value = False
        
        add_url = reverse('add_favourite')
        response = self.client.post(add_url, {
            'user_id': self.user_id,
            'game_id': self.game_id
        }, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['message'], 'Game added to favourites')
        
        mock_filter.return_value.exists.return_value = True
        
        check_url = reverse('check_favourite')
        response = self.client.get(check_url, {
            'user_id': self.user_id,
            'game_id': self.game_id
        })
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['is_favourited'])
    
    @patch('backend.favourites.views.Favourite.objects.filter')
    @patch('backend.favourites.views.Users.objects.get')
    def test_get_user_favourites_workflow(self, mock_get_user, mock_filter):
        """Test retrieving all favourites for a user."""
        # Mock user
        mock_user = MagicMock()
        mock_user.id = self.user_id
        mock_user.username = 'testuser'
        mock_get_user.return_value = mock_user
        
        mock_fav1 = MagicMock()
        mock_fav1.id = 1
        mock_fav1.game = 1
        
        mock_fav2 = MagicMock()
        mock_fav2.id = 2
        mock_fav2.game = 2
        
        mock_fav3 = MagicMock()
        mock_fav3.id = 3
        mock_fav3.game = 3
        
        mock_filter.return_value.all.return_value = [mock_fav1, mock_fav2, mock_fav3]
        
        get_url = reverse('get_favourites', kwargs={'user_id': self.user_id})
        response = self.client.get(get_url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user_id'], self.user_id)
        self.assertEqual(response.data['username'], 'testuser')
        self.assertEqual(response.data['count'], 3)
        self.assertEqual(len(response.data['favourites']), 3)
    
    @patch('backend.favourites.views.Favourite.objects.filter')
    @patch('backend.favourites.views.Users.objects.get')
    def test_duplicate_favourite_prevention(self, mock_get_user, mock_filter):
        """Test that adding the same favourite twice is prevented."""
        mock_user = MagicMock()
        mock_user.id = self.user_id
        mock_get_user.return_value = mock_user
        
        mock_filter.return_value.exists.return_value = True
        
        add_url = reverse('add_favourite')
        response = self.client.post(add_url, {
            'user_id': self.user_id,
            'game_id': self.game_id
        }, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['error'], 'Game already in favourites')
