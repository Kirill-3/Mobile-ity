import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import GameDetails from '../pages/GameDetails';

const mockNavigate = vi.fn();
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});
vi.mock('../utils/iconUtils', () => ({
  normalizeIconUrl: (url) => url || '/default-icon.png',
}));
vi.mock('../utils/trailerUtils', () => ({
  normalizeTrailerUrl: (url) => url || '',
}));
vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ userId: 1 }),
}));
vi.mock('../hooks/useFavourite', () => ({
  useFavourite: () => ({
    isFavourited: false,
    favouriteLoading: false,
    toggleFavourite: vi.fn(),
  }),
}));

global.fetch = vi.fn();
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

  it('should allow a logged-in user to submit a review', async () => {
    const user = { user: { id: 99, username: 'TestUser' } };
    localStorage.setItem('user', JSON.stringify(user));
    const mockGame = { id: 1, title: 'Game', reviews: [] };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Review added' }),
    });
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
    await waitFor(() => screen.getByText('Add a Review'));
    fireEvent.click(screen.getByText('Add a Review'));
    expect(screen.getByText('Review Description:')).toBeInTheDocument();
    const textArea = screen.getByPlaceholderText('Share your thoughts on the accessibility...');
    fireEvent.change(textArea, { target: { value: 'Great game' } });
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: '5' } });
    const submitBtn = screen.getByText('Post Review');
    fireEvent.click(submitBtn);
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