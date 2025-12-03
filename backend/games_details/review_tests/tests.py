from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from backend.browse_games.models import Users, AccessibilityOptions
from backend.profile.models import UserAccessibilityOption
import json

class UserProfileViewTests(TestCase):
    """
    Tests for the user_profile_view endpoint (GET, PUT, DELETE).
    """
    def setUp(self):
        """
        Set up the test environment.
        
        Creates:
        - An APIClient instance.
        - The URL for the user profile endpoint.
        - A primary test user for performing actions.
        - A secondary test user for verifying unique constraint conflicts.
        """
        self.client = APIClient()
        self.url = reverse('user_profile')
        
        self.user = Users.objects.create(
            username="testuser", 
            email="test@example.com", 
            password_hash="hashed_secret",
            admin=False
        )
        
        self.other_user = Users.objects.create(
            username="otheruser", 
            email="other@example.com", 
            password_hash="hashed_secret",
            admin=False
        )

    def test_get_profile_success(self):
        """Test retrieving a valid user profile."""
        response = self.client.get(self.url, {'user_id': self.user.id})
        
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['username'], 'testuser')
        self.assertEqual(data['email'], 'test@example.com')
        self.assertEqual(data['id'], self.user.id)

    def test_get_profile_missing_id(self):
        """Test error when user_id is missing."""
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()['error'], 'User ID is required')

    def test_get_profile_not_found(self):
        """Test error when user does not exist."""
        response = self.client.get(self.url, {'user_id': 9999})
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()['error'], 'User not found')

    def test_update_profile_success(self):
        """Test successfully updating username and email."""
        payload = {
            'user_id': self.user.id,
            'username': 'updateduser',
            'email': 'updated@example.com'
        }
        
        response = self.client.put(
            self.url, 
            data=payload, 
            format='json'
        )
        
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.username, 'updateduser')
        self.assertEqual(self.user.email, 'updated@example.com')

    def test_update_profile_duplicate_username(self):
        """Test error when updating to an existing username."""
        payload = {
            'user_id': self.user.id,
            'username': 'otheruser',
            'email': 'test@example.com'
        }
        
        response = self.client.put(
            self.url, 
            data=payload, 
            format='json'
        )
        
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()['error'], 'Username already taken')

    def test_update_profile_duplicate_email(self):
        """Test error when updating to an existing email."""
        payload = {
            'user_id': self.user.id,
            'username': 'testuser',
            'email': 'other@example.com'
        }
        
        response = self.client.put(
            self.url, 
            data=payload, 
            format='json'
        )
        
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()['error'], 'Email already taken')

    def test_delete_profile_success(self):
        """Test successfully deleting a user account."""
        payload = {'user_id': self.user.id}
        
        response = self.client.delete(
            self.url, 
            data=payload, 
            format='json'
        )
        
        self.assertEqual(response.status_code, 200)
        self.assertFalse(Users.objects.filter(id=self.user.id).exists())


class UserAccessibilityViewTests(TestCase):
    """
    Tests for the user_accessibility_preferences_view endpoint.
    Since the view uses raw SQL, these tests rely on the test database 
    tables being correctly created by the managed test runner.
    """
    def setUp(self):
        """
        Set up the test environment.
        
        Creates:
        - An APIClient instance.
        - The URL for the accessibility endpoint.
        - A test user.
        - Several standard accessibility options for selection.
        """
        self.client = APIClient()
        self.url = reverse('user_accessibility')
        
        self.user = Users.objects.create(
            username="acc_user", 
            email="acc@test.com", 
            password_hash="hash"
        )
        
        self.option1 = AccessibilityOptions.objects.create(accessibility_name="Visual Aid")
        self.option2 = AccessibilityOptions.objects.create(accessibility_name="Audio Assist")
        self.option3 = AccessibilityOptions.objects.create(accessibility_name="Motor Aid")

    def test_get_accessibility_empty(self):
        """Test retrieving preferences when none are set."""
        response = self.client.get(self.url, {'user_id': self.user.id})
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['selected_ids'], [])

    def test_get_accessibility_with_data(self):
        """Test retrieving existing preferences."""
        UserAccessibilityOption.objects.create(user=self.user, accessibility=self.option1)
        UserAccessibilityOption.objects.create(user=self.user, accessibility=self.option3)
        
        response = self.client.get(self.url, {'user_id': self.user.id})
        
        self.assertEqual(response.status_code, 200)
        selected_ids = response.json()['selected_ids']
        self.assertIn(self.option1.accessibility_id, selected_ids)
        self.assertIn(self.option3.accessibility_id, selected_ids)
        self.assertNotIn(self.option2.accessibility_id, selected_ids)

    def test_save_accessibility_preferences(self):
        """Test saving new preferences (POST)."""
        payload = {
            'user_id': self.user.id,
            'accessibility_ids': [self.option1.accessibility_id, self.option2.accessibility_id]
        }
        
        response = self.client.post(
            self.url, 
            data=payload, 
            format='json'
        )
        
        self.assertEqual(response.status_code, 200)
        
        options = UserAccessibilityOption.objects.filter(user=self.user)
        self.assertEqual(options.count(), 2)
        
        saved_ids = list(options.values_list('accessibility_id', flat=True))
        self.assertIn(self.option1.accessibility_id, saved_ids)
        self.assertIn(self.option2.accessibility_id, saved_ids)

    def test_update_accessibility_clears_old(self):
        """Test that posting new data clears previous selections."""
        UserAccessibilityOption.objects.create(user=self.user, accessibility=self.option1)
        
        payload = {
            'user_id': self.user.id,
            'accessibility_ids': [self.option2.accessibility_id]
        }
        
        response = self.client.post(
            self.url, 
            data=payload, 
            format='json'
        )
        
        self.assertEqual(response.status_code, 200)
        
        options = UserAccessibilityOption.objects.filter(user=self.user)
        self.assertEqual(options.count(), 1)
        self.assertEqual(options.first().accessibility.accessibility_id, self.option2.accessibility_id)

    def test_save_accessibility_invalid_user(self):
        """Test error when trying to save for non-existent user."""
        payload = {
            'user_id': 9999,
            'accessibility_ids': [1]
        }
        
        response = self.client.post(
            self.url, 
            data=payload, 
            format='json'
        )
        
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()['error'], 'User not found')