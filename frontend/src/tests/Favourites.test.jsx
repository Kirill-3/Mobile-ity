import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Favourites from '../pages/Favourites';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../utils/iconUtils', () => ({
  normalizeIconUrl: (url) => url || '/default-icon.png',
}));

global.fetch = vi.fn();

const renderWithRouter = (ui) => {
  return render(
    <MemoryRouter>
      {ui}
    </MemoryRouter>
  );
};

describe('Favourites Component', () => {
  beforeEach(() => {
    localStorage.clear();
    mockNavigate.mockClear();
    global.fetch.mockClear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should show error and login button when user is not logged in', async () => {
    renderWithRouter(<Favourites />);

    await waitFor(() => {
      expect(screen.getByText('Please log in to view your favourites.')).toBeInTheDocument();
      const loginButton = screen.getByText('Go to Login');
      expect(loginButton).toBeInTheDocument();
    });

    const loginButton = screen.getByText('Go to Login');
    fireEvent.click(loginButton);
    expect(mockNavigate).toHaveBeenCalledWith('/account');
  });

  it('should show empty state with browse games option when user has no favourites', async () => {
    localStorage.setItem('user', JSON.stringify({
      user: { id: 1, username: 'testuser' }
    }));

    global.fetch.mockResolvedValueOnce({
      json: async () => ({ favourites: [] })
    });

    renderWithRouter(<Favourites />);

    await waitFor(() => {
      expect(screen.getByText("You haven't added any games to your favourites yet.")).toBeInTheDocument();
      const browseButton = screen.getByText('Browse Games');
      expect(browseButton).toBeInTheDocument();
    });

    const browseButton = screen.getByText('Browse Games');
    fireEvent.click(browseButton);
    expect(mockNavigate).toHaveBeenCalledWith('/browse-games');
  });

  it('should display favourite games with all details', async () => {
    localStorage.setItem('user', JSON.stringify({
      user: { id: 1, username: 'JohnDoe' }
    }));

    const mockFavourites = [{ id: 1, game_id: 101 }];
    const mockGame = {
      id: 101,
      title: 'Test Game',
      genre_name: 'Action',
      accessibility_rating: 4.5,
      icon_url: '/test-icon.png'
    };

    global.fetch
      .mockResolvedValueOnce({
        json: async () => ({ favourites: mockFavourites })
      })
      .mockResolvedValueOnce({
        json: async () => mockGame
      });

    renderWithRouter(<Favourites />);

    await waitFor(() => {
      expect(screen.getByText("JohnDoe's Favourites")).toBeInTheDocument();
      expect(screen.getByText('Test Game')).toBeInTheDocument();
      expect(screen.getByText('Action')).toBeInTheDocument();
      expect(screen.getByText('⭐ 4.5/5')).toBeInTheDocument();
      const icon = screen.getByAltText('Test Game');
      expect(icon).toHaveAttribute('src', '/test-icon.png');
    });
  });

  it('should handle games with missing genre and rating', async () => {
    localStorage.setItem('user', JSON.stringify({
      user: { id: 1, username: 'testuser' }
    }));

    const mockFavourites = [{ id: 1, game_id: 101 }];
    const mockGame = {
      id: 101,
      title: 'Test Game'
    };

    global.fetch
      .mockResolvedValueOnce({
        json: async () => ({ favourites: mockFavourites })
      })
      .mockResolvedValueOnce({
        json: async () => mockGame
      });

    renderWithRouter(<Favourites />);

    await waitFor(() => {
      expect(screen.getByText('Test Game')).toBeInTheDocument();
      expect(screen.getByText('Unknown')).toBeInTheDocument();
      expect(screen.queryByText(/⭐/)).not.toBeInTheDocument();
    });
  });

  it('should remove game from favourites when remove button is clicked', async () => {
    localStorage.setItem('user', JSON.stringify({
      user: { id: 1, username: 'testuser' }
    }));

    const mockFavourites = [{ id: 1, game_id: 101 }];
    const mockGame = {
      id: 101,
      title: 'Test Game',
      genre_name: 'Action'
    };

    global.fetch
      .mockResolvedValueOnce({
        json: async () => ({ favourites: mockFavourites })
      })
      .mockResolvedValueOnce({
        json: async () => mockGame
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({})
      });

    renderWithRouter(<Favourites />);

    await waitFor(() => {
      expect(screen.getByText('Test Game')).toBeInTheDocument();
    });

    const removeButton = screen.getByText('❌ Remove');
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/favourites/remove/',
        expect.objectContaining({
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: 1, game_id: 101 })
        })
      );
      expect(screen.queryByText('Test Game')).not.toBeInTheDocument();
    });
  });

  it('should navigate to game details when view button is clicked', async () => {
    localStorage.setItem('user', JSON.stringify({
      user: { id: 1, username: 'testuser' }
    }));

    const mockFavourites = [{ id: 1, game_id: 101 }];
    const mockGame = { id: 101, title: 'Test Game' };

    global.fetch
      .mockResolvedValueOnce({
        json: async () => ({ favourites: mockFavourites })
      })
      .mockResolvedValueOnce({
        json: async () => mockGame
      });

    renderWithRouter(<Favourites />);

    await waitFor(() => {
      expect(screen.getByText('Test Game')).toBeInTheDocument();
    });

    const viewButton = screen.getByText('View Details');
    fireEvent.click(viewButton);

    expect(mockNavigate).toHaveBeenCalledWith('/games/101');
  });

  it('should handle removing one game from multiple favourites', async () => {
    localStorage.setItem('user', JSON.stringify({
      user: { id: 1, username: 'testuser' }
    }));

    const mockFavourites = [
      { id: 1, game_id: 101 },
      { id: 2, game_id: 102 }
    ];

    const mockGame1 = { id: 101, title: 'Game 1', genre_name: 'Action' };
    const mockGame2 = { id: 102, title: 'Game 2', genre_name: 'Adventure' };

    global.fetch
      .mockResolvedValueOnce({
        json: async () => ({ favourites: mockFavourites })
      })
      .mockResolvedValueOnce({
        json: async () => mockGame1
      })
      .mockResolvedValueOnce({
        json: async () => mockGame2
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({})
      });

    renderWithRouter(<Favourites />);

    await waitFor(() => {
      expect(screen.getByText('Game 1')).toBeInTheDocument();
      expect(screen.getByText('Game 2')).toBeInTheDocument();
    });

    const removeButtons = screen.getAllByText('❌ Remove');
    fireEvent.click(removeButtons[0]);

    await waitFor(() => {
      expect(screen.queryByText('Game 1')).not.toBeInTheDocument();
      expect(screen.getByText('Game 2')).toBeInTheDocument();
    });
  });

  it('should show empty state after removing last favourite', async () => {
    localStorage.setItem('user', JSON.stringify({
      user: { id: 1, username: 'testuser' }
    }));

    const mockFavourites = [{ id: 1, game_id: 101 }];
    const mockGame = { id: 101, title: 'Test Game' };

    global.fetch
      .mockResolvedValueOnce({
        json: async () => ({ favourites: mockFavourites })
      })
      .mockResolvedValueOnce({
        json: async () => mockGame
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({})
      });

    renderWithRouter(<Favourites />);

    await waitFor(() => {
      expect(screen.getByText('Test Game')).toBeInTheDocument();
    });

    const removeButton = screen.getByText('❌ Remove');
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(screen.getByText("You haven't added any games to your favourites yet.")).toBeInTheDocument();
    });
  });

  it('should display multiple games with varied data correctly', async () => {
    localStorage.setItem('user', JSON.stringify({
      user: { id: 1, username: 'testuser' }
    }));

    const mockFavourites = [
      { id: 1, game_id: 101 },
      { id: 2, game_id: 102 }
    ];

    const mockGames = [
      { id: 101, title: 'Full Data Game', genre_name: 'Action', accessibility_rating: 5, icon_url: '/icon1.png' },
      { id: 102, title: 'Minimal Data Game', accessibility_rating: 3 }
    ];

    global.fetch
      .mockResolvedValueOnce({
        json: async () => ({ favourites: mockFavourites })
      })
      .mockResolvedValueOnce({
        json: async () => mockGames[0]
      })
      .mockResolvedValueOnce({
        json: async () => mockGames[1]
      });

    renderWithRouter(<Favourites />);

    await waitFor(() => {
      expect(screen.getByText('Full Data Game')).toBeInTheDocument();
      expect(screen.getByText('Minimal Data Game')).toBeInTheDocument();
      expect(screen.getByText('Action')).toBeInTheDocument();
      expect(screen.getByText('Unknown')).toBeInTheDocument();
      expect(screen.getByText('⭐ 5/5')).toBeInTheDocument();
      expect(screen.getByText('⭐ 3/5')).toBeInTheDocument();
    });
  });

  it('should handle failed remove request without removing from UI', async () => {
    localStorage.setItem('user', JSON.stringify({
      user: { id: 1, username: 'testuser' }
    }));

    const mockFavourites = [{ id: 1, game_id: 101 }];
    const mockGame = { id: 101, title: 'Test Game' };

    global.fetch
      .mockResolvedValueOnce({
        json: async () => ({ favourites: mockFavourites })
      })
      .mockResolvedValueOnce({
        json: async () => mockGame
      })
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({})
      });

    renderWithRouter(<Favourites />);

    await waitFor(() => {
      expect(screen.getByText('Test Game')).toBeInTheDocument();
    });

    const removeButton = screen.getByText('❌ Remove');
    fireEvent.click(removeButton);

    await waitFor(() => {
      expect(screen.getByText('Test Game')).toBeInTheDocument();
    });
  });
});
