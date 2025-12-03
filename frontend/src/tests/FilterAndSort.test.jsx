// @vitest-environment jsdom
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import BrowseGames from '../pages/BrowseGames'; 

// Setup
const mockNavigate = vi.fn();
vi.mock('react-router', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('lucide-react', () => ({
  Filter: () => <span data-testid="icon-filter">FilterIcon</span>,
  Search: () => <span data-testid="icon-search">SearchIcon</span>,
  ArrowUpDown: () => <span data-testid="icon-sort">SortIcon</span>,
}));

// Mock data
const mockGamesData = [
  { id: 1, title: 'Clash Royal', genre: 'Platformer', price: 50, accessibility_rating: 5, icon_url: '/media/mario.jpg' },
  { id: 2, title: 'Coin Master', genre: 'Shooter', price: 60, accessibility_rating: 4, icon_url: '/media/Coin Master.jpg' },
];

const mockAccessibilityOptions = [
  { id: 1, accessibility_name: 'Hearing Impairments' },
  { id: 2, accessibility_name: 'Learning Disabilities' },
];

const mockGenresOptions = [
  { id: 1, genre_name: 'Platformer' },
  { id: 2, genre_name: 'Shooter' },
];

const mockMaxPrice = { max_price: 200 };

describe('BrowseGames Component Tests', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn((url) => {
      const urlString = url.toString();
      if (urlString.includes('/accessibility-options/')) return Promise.resolve({ json: () => Promise.resolve(mockAccessibilityOptions) });
      if (urlString.includes('/genres/')) return Promise.resolve({ json: () => Promise.resolve(mockGenresOptions) });
      if (urlString.includes('/max-price/')) return Promise.resolve({ json: () => Promise.resolve(mockMaxPrice) });
      let sortedGames = [...mockGamesData];
    
      // simulate sorting price low to high
      if (urlString.includes('price_asc')) {
        sortedGames.sort((a, b) => a.price - b.price);
      }
      // simulate sorting price high to low
      else if (urlString.includes('price_desc')) {
        sortedGames.sort((a, b) => b.price - a.price);
      }
      
      return Promise.resolve({ json: () => Promise.resolve(sortedGames) });
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // Wait for data fetch
  const waitForDataLoad = async () => {
    await waitFor(() => {
      expect(screen.getByText('Clash Royal')).toBeInTheDocument();
    });
  };

  // Test rendering
  it('renders the main header and search bar correctly', async () => {
    render(<BrowseGames />);
    await waitForDataLoad();
    expect(screen.getByText('Browse Games')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search by title or genre...')).toBeInTheDocument();
  });

  // Test game fetching
  it('fetches and displays games on initial load', async () => {
    render(<BrowseGames />);
    await waitForDataLoad();
    expect(screen.getByText('Coin Master')).toBeInTheDocument();
    const stars = screen.getAllByText('★');
    expect(stars.length).toBeGreaterThan(0);
  });

  // Test filter button hides / displays panel
  it('toggles the filter panel when "Filter" button is clicked', async () => {
    render(<BrowseGames />);
    await waitForDataLoad();
    const optionsQuery = screen.queryByText('Accessibility Needs:');
    expect(optionsQuery).not.toBeInTheDocument();
    const filterBtn = screen.getByRole('button', { name: /filter/i });
    fireEvent.click(filterBtn);
    expect(screen.getByText('Accessibility Needs:')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Hearing Impairments')).toBeInTheDocument();
    });
  });

  // Check genre filtering works
  it('updates state when a Genre checkbox is clicked', async () => {
    render(<BrowseGames />);
    await waitForDataLoad();
    fireEvent.click(screen.getByRole('button', { name: /filter/i }));
    await waitFor(() => screen.getByText('Platformer'));
    const platformerCheckbox = screen.getByLabelText('Platformer');
    fireEvent.click(platformerCheckbox);
    expect(platformerCheckbox).toBeChecked();
    fireEvent.click(platformerCheckbox);
    expect(platformerCheckbox).not.toBeChecked();
  });

  // Check age rating filtering works
  it('switches state when Age Rating radio button is changed', async () => {
    render(<BrowseGames />);
    await waitForDataLoad();
    fireEvent.click(screen.getByRole('button', { name: /filter/i }));
    const pegi12 = screen.getByLabelText('PEGI 12+');
    const pegi18 = screen.getByLabelText('PEGI 18+');
    fireEvent.click(pegi12);
    expect(pegi12).toBeChecked();
    expect(pegi18).not.toBeChecked();
    fireEvent.click(pegi18);
    expect(pegi18).toBeChecked();
    expect(pegi12).not.toBeChecked(); 
  });

  // Check price input logic
  it('handles price input logic correctly (Min pushes Max)', async () => {
    render(<BrowseGames />);
    await waitForDataLoad();
    fireEvent.click(screen.getByRole('button', { name: /filter/i }));
    await waitFor(() => screen.getByDisplayValue('200'));
    const minInput = screen.getByPlaceholderText('0');
    const maxInput = screen.getByPlaceholderText('200');
    // User types 250 into Min (Max is 200)
    fireEvent.change(minInput, { target: { value: '250', name: 'min' } });
    expect(minInput.value).toBe('200');
    // Min is 50, User sets Max to 10, should reduce min to 10
    fireEvent.change(minInput, { target: { value: '50', name: 'min' } });
    fireEvent.change(maxInput, { target: { value: '10', name: 'max' } });
    expect(minInput.value).toBe('10');
    expect(maxInput.value).toBe('10');
  });

  // Check that changing sort triggers new API call
  it('fetches games with new sorting criteria when changed', async () => {
    render(<BrowseGames />);
    await waitForDataLoad();
    global.fetch.mockClear(); 
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'price_asc' } });
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('sorting_criteria=price_asc'));
    });
  });

  // Check all sort options render
  it('renders all sort options in the dropdown', async () => {
    render(<BrowseGames />);
    await waitForDataLoad();
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(8);
  });

  // Check UI updates the list order based on sorting
  it('reorders the game list in the UI when sorting is changed', async () => {
    render(<BrowseGames />);
    await waitForDataLoad();
    // Price High to Low (Coin Master $60, Clash Royal $50)
    let titles = document.querySelectorAll('.game-title');
    expect(titles[0].textContent).toBe('Coin Master');
    expect(titles[1].textContent).toBe('Clash Royal');
    // Switch to Price Low to High
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'price_asc' } });
    await waitFor(() => {
      titles = document.querySelectorAll('.game-title');
      expect(titles[0].textContent).toBe('Clash Royal');
      expect(titles[1].textContent).toBe('Coin Master');
    });
  });

});