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

describe('GameDetails Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    global.fetch.mockClear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should show loading state initially', () => {
    global.fetch.mockImplementation(() => new Promise(() => {}));

    renderWithRouter();

    expect(screen.getByText('Loading game...')).toBeInTheDocument();
  });

  it('should display game details after loading', async () => {
    const mockGame = {
      id: 1,
      title: 'Test Game',
      description: 'A great test game',
      developer: 'Test Developer',
      release_date: '2024-01-01',
      price: 9.99,
      age_rating: '12+',
      genre_name: 'Action',
      accessibility_rating: 4.5,
      review_count: 10,
      icon_url: '/test-icon.png',
      trailer_url: 'https://youtube.com/embed/test',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText('Test Game')).toBeInTheDocument();
      expect(screen.getByText('A great test game')).toBeInTheDocument();
      expect(screen.getByText('Test Developer')).toBeInTheDocument();
      expect(screen.getByText('2024-01-01')).toBeInTheDocument();
      expect(screen.getByText('£9.99')).toBeInTheDocument();
      expect(screen.getByText('12+')).toBeInTheDocument();
    });
  });

  it('should display "No game found" when game does not exist', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    });

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText('No game found.')).toBeInTheDocument();
    });
  });

  it('should display accessibility features when available', async () => {
    const mockGame = {
      id: 1,
      title: 'Accessible Game',
      description: 'Very accessible',
      accessibility_features: ['Subtitles', 'Colorblind Mode', 'One-handed Play'],
      accessibility_rating: 5,
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText('Accessibility Features')).toBeInTheDocument();
      expect(screen.getByText('Subtitles')).toBeInTheDocument();
      expect(screen.getByText('Colorblind Mode')).toBeInTheDocument();
      expect(screen.getByText('One-handed Play')).toBeInTheDocument();
    });
  });

  it('should display trailer when trailer_url is available', async () => {
    const mockGame = {
      id: 1,
      title: 'Game with Trailer',
      description: 'Has a trailer',
      trailer_url: 'https://youtube.com/embed/testvideo',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    renderWithRouter();

    await waitFor(() => {
      const iframe = screen.getByTitle('Game with Trailer trailer');
      expect(iframe).toBeInTheDocument();
      expect(iframe).toHaveAttribute('src', 'https://youtube.com/embed/testvideo');
    });
  });

  it('should navigate back when back button is clicked', async () => {
    const mockGame = {
      id: 1,
      title: 'Test Game',
      description: 'A test game',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText('Test Game')).toBeInTheDocument();
    });

    const backButton = screen.getByText('Back');
    fireEvent.click(backButton);

    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  it('should display Google Play link when game_url is available', async () => {
    const mockGame = {
      id: 1,
      title: 'Game on Play Store',
      description: 'Available on Google Play',
      game_url: 'https://play.google.com/store/apps/details?id=test.game',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    renderWithRouter();

    await waitFor(() => {
      const playLink = screen.getByText('Get it on Google Play!');
      expect(playLink).toBeInTheDocument();
      expect(playLink.closest('a')).toHaveAttribute('href', 'https://play.google.com/store/apps/details?id=test.game');
    });
  });

  it('should display "Free" when price is not set', async () => {
    const mockGame = {
      id: 1,
      title: 'Free Game',
      description: 'A free game',
      price: null,
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText('Free')).toBeInTheDocument();
    });
  });

  it('should display genre tag when genre_name is available', async () => {
    const mockGame = {
      id: 1,
      title: 'Adventure Game',
      description: 'An adventure',
      genre_name: 'Adventure',
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText('Genre')).toBeInTheDocument();
      expect(screen.getByText('Adventure')).toBeInTheDocument();
    });
  });

  it('should display review count with accessibility rating', async () => {
    const mockGame = {
      id: 1,
      title: 'Rated Game',
      description: 'Has ratings',
      accessibility_rating: 4.5,
      review_count: 25,
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    renderWithRouter();

    await waitFor(() => {
      const reviewCounts = screen.getAllByText(/25 reviews/);
      expect(reviewCounts.length).toBeGreaterThan(0);
      
      const ratings = screen.getAllByText(/4.5/);
      expect(ratings.length).toBeGreaterThan(0);
    });
  });
});