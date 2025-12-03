import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import GameDetails from '../pages/GameDetails';

/**
 * @file Reviews.test.jsx
 * @description Integration tests specifically for the "User Reviews" section of the GameDetails page.
 * Covers listing reviews, handling empty states, authentication barriers, and the review submission form flow.
 */

// Mock navigation to test redirects (though mostly unused in this specific suite, it prevents errors)
const mockNavigate = vi.fn();
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock utility functions to avoid testing their logic here
vi.mock('../utils/iconUtils', () => ({
  normalizeIconUrl: (url) => url || '/default-icon.png',
}));
vi.mock('../utils/trailerUtils', () => ({
  normalizeTrailerUrl: (url) => url || '',
}));

/**
 * Mocks the custom Auth hook.
 * default: returns a valid userId to simulate a logged-in state for component rendering checks.
 * Specific tests (like the Login Modal test) may override this behavior via localStorage or internal logic if the hook reads from it.
 */
vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ userId: 1 }),
}));

/**
 * Mocks the Favourites hook to isolate Review testing.
 * Prevents the GameDetails component from firing unrelated API calls for the favourites feature.
 */
vi.mock('../hooks/useFavourite', () => ({
  useFavourite: () => ({
    isFavourited: false,
    favouriteLoading: false,
    toggleFavourite: vi.fn(),
  }),
}));

global.fetch = vi.fn();

/**
 * Helper to render the GameDetails component within a MemoryRouter.
 * Simulates visiting the URL `/games/:id`.
 * @param {string} gameId - The ID of the game to render.
 */
const renderWithRouter = (gameId = '1') => {
  return render(
    <MemoryRouter initialEntries={[`/games/${gameId}`]}>
      <Routes>
        <Route path="/games/:id" element={<GameDetails />} />
      </Routes>
    </MemoryRouter>
  );
};

describe('GameDetails - Reviews Section', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    global.fetch.mockClear();
    localStorage.clear();
  });
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should display a list of reviews when reviews exist', async () => {
    const mockGameWithReviews = {
      id: 1,
      title: 'Reviewed Game',
      reviews: [
        {
          review_id: 1,
          username: 'ReviewerOne',
          rating: 5,
          review_text: 'Excellent accessibility options!',
          review_date: '2024-02-15T12:00:00Z'
        }
      ]
    };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGameWithReviews,
    });
    renderWithRouter();
    await waitFor(() => {
      expect(screen.getByText('User Reviews')).toBeInTheDocument();
      expect(screen.getByText('ReviewerOne')).toBeInTheDocument();
      expect(screen.getByText('Excellent accessibility options!')).toBeInTheDocument();
      const filledStars = document.querySelectorAll('.review-rating .star.filled');
      expect(filledStars.length).toBeGreaterThan(0); 
    });
  });

  it('should display "No reviews yet" when the review list is empty', async () => {
    const mockGameEmptyReviews = {
      id: 1,
      title: 'New Game',
      reviews: []
    };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGameEmptyReviews,
    });
    renderWithRouter();
    await waitFor(() => {
      expect(screen.getByText('No reviews yet for this game.')).toBeInTheDocument();
    });
  });

  it('should show the login modal when a logged-out user clicks "Add a Review"', async () => {
    localStorage.removeItem('user');
    const mockGame = { id: 1, title: 'Game', reviews: [] };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });
    renderWithRouter();
    await waitFor(() => {
      expect(screen.getByText('Add a Review')).toBeInTheDocument();
    });
    const addButton = screen.getByText('Add a Review');
    fireEvent.click(addButton);
    await waitFor(() => {
      expect(screen.getByText('Log In Required')).toBeInTheDocument();
      expect(screen.getByText('You must be logged in to leave a review.')).toBeInTheDocument();
    });
  });

  /**
   * @test Validates the full review submission flow.
   * This requires a sequence of 3 fetch mocks:
   * 1. Initial page load (Game data with 0 reviews).
   * 2. POST request (Submitting the new review).
   * 3. Refetch (Reloading the game data to show the new review in the list).
   */
  it('should allow a logged-in user to submit a review', async () => {
    const user = { user: { id: 99, username: 'TestUser' } };
    localStorage.setItem('user', JSON.stringify(user));
    
    // 1. Initial Load
    const mockGame = { id: 1, title: 'Game', reviews: [] };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    // 2. Submit Review POST response
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Review added' }),
    });

    // 3. Re-fetch Game Data (includes the new review)
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ 
        ...mockGame, 
        reviews: [{ 
            review_id: 2, 
            username: 'TestUser', 
            rating: 5, 
            review_text: 'Great game' 
        }] 
      }),
    });

    renderWithRouter();
    
    // Open Modal
    await waitFor(() => screen.getByText('Add a Review'));
    fireEvent.click(screen.getByText('Add a Review'));
    
    // Fill Form
    expect(screen.getByText('Review Description:')).toBeInTheDocument();
    const textArea = screen.getByPlaceholderText('Share your thoughts on the accessibility...');
    fireEvent.change(textArea, { target: { value: 'Great game' } });
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: '5' } });
    
    // Submit
    const submitBtn = screen.getByText('Post Review');
    fireEvent.click(submitBtn);

    // Verify API Call
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/games/1/reviews/'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            user_id: 99,
            rating: 5,
            review_text: 'Great game'
          })
        })
      );
    });
  });
});