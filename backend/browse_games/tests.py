from django.test import TestCase, Client
from django.urls import reverse
from datetime import date

# 1. IMPORT FROM GAMES_DETAILS (Plural Names)
from backend.games_details.models import (
    Game, 
    Genre, 
    GameClickTracker, 
    Review, 
    AccessibilityOptions,      # Plural
    GameAccessibilityOptions   # Plural
)

# 2. IMPORT USERS FROM BROWSE_GAMES
from backend.browse_games.models import Users

# --- MANAGED HACK ---
# Force Django to create test tables for ALL models
Game._meta.managed = True
Genre._meta.managed = True
GameClickTracker._meta.managed = True
Review._meta.managed = True
AccessibilityOptions._meta.managed = True
GameAccessibilityOptions._meta.managed = True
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
        self.blind_support = AccessibilityOptions.objects.create(accessibility_name="Blindness Support")
        self.deaf_support = AccessibilityOptions.objects.create(accessibility_name="Deafness Support")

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
        GameAccessibilityOptions.objects.create(game=self.game_a, accessibility_option=self.blind_support)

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
        GameAccessibilityOptions.objects.create(game=self.game_b, accessibility_option=self.deaf_support)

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