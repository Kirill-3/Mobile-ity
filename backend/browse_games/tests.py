from django.test import TestCase, Client
from django.urls import reverse
from .models import AccessibilityOptions
from backend.games_details.models import Game, Genre, GameClickTracker

# Temporarily sets db to managed for testing
Game._meta.managed = True
Genre._meta.managed = True
GameClickTracker._meta.managed = True
AccessibilityOptions._meta.managed = True

class PopularityTrackingTest(TestCase):
    def setUp(self):
        """
        Runs before every test. We set up a dummy game and genre here.
        """
        self.client = Client()
        
        self.genre = Genre.objects.create(
            genre_name="Test Strategy"
        )

        self.game = Game.objects.create(
            title="Clash Royal",
            genre=self.genre,
            description="A test description.",
            age_rating=12,
            popularity=0,
            price=0.00,
            accessibility_rating=0.0
        )

        self.url = reverse('track-popularity', args=[self.game.id])

    def test_popularity_increments_on_first_click(self):
        """
        Test that a valid POST request increases popularity by 1.
        """
        response = self.client.post(self.url)
        
        self.game.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.game.popularity, 1)
        self.assertEqual(response.json()['status'], 'success')

    def test_popularity_does_not_increment_twice_for_same_session(self):
        """
        Test that clicking twice in the same session only counts ONCE.
        """
        # First click
        self.client.post(self.url)
        self.game.refresh_from_db()
        self.assertEqual(self.game.popularity, 1)

        # Second click in same session
        response = self.client.post(self.url)
        self.game.refresh_from_db()
        
        self.assertEqual(self.game.popularity, 1) # Shouldnt change
        self.assertEqual(response.json()['status'], 'ignored')

    def test_different_sessions_increment_score_independently(self):
        """
        Test that two different users (clients) both count towards the score.
        """
        client_a = Client()
        client_a.post(self.url)
        
        self.game.refresh_from_db()
        self.assertEqual(self.game.popularity, 1)

        # User B Clicks - should update score
        client_b = Client()
        client_b.post(self.url)
        
        self.game.refresh_from_db()
        self.assertEqual(self.game.popularity, 2)

    def test_invalid_game_id_returns_404(self):
        """
        Test that sending a request to a non-existent game ID fails gracefully.
        """
        invalid_url = reverse('track-popularity', args=[9999])
        response = self.client.post(invalid_url)
        
        self.assertEqual(response.status_code, 404)