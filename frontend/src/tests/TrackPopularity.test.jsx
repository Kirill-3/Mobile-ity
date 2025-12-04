import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import BrowseGames from '../pages/BrowseGames';

const mockNavigate = vi.fn();
vi.mock('react-router', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('lucide-react', () => ({
  Filter: () => <span data-testid="icon-filter" />,
  Search: () => <span data-testid="icon-search" />,
  ArrowUpDown: () => <span data-testid="icon-arrow" />,
}));

describe('BrowseGames Popularity Tracking', () => {
  const mockGames = [
    {
      id: 1,
      title: 'Clash Royal',
      icon_url: 'backend/game-data/clash-royal/icon.jpg',
      accessibility_rating: 5,
      popularity: 10,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn((url) => {
      if (url.includes('browse-games')) {
        return Promise.resolve({
          json: () => Promise.resolve(mockGames),
        });
      }
      return Promise.resolve({ json: () => Promise.resolve({}) });
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends a POST request to track popularity and navigates when a game card is clicked', async () => {
    render(<BrowseGames />);
    const gameCard = await screen.findByText('Clash Royal');
    fireEvent.click(gameCard);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/games/1/track-popularity/'),
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
    );
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/games/1');
    });
  });

  it('navigates to the game page even if the popularity API fails (Fire and Forget)', async () => {
    global.fetch = vi.fn((url) => {
      if (url.includes('browse-games')) {
        return Promise.resolve({ json: () => Promise.resolve(mockGames) });
      }
      if (url.includes('track-popularity')) {
        return Promise.reject(new Error('Network Error'));
      }
      return Promise.resolve({ json: () => Promise.resolve({}) });
    });

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<BrowseGames />);

    // Click game
    const gameCard = await screen.findByText('Clash Royal');
    fireEvent.click(gameCard);
    await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/games/1');
        });

    });
});