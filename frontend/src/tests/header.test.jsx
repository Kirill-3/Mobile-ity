import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Header from '../components/header';

vi.mock('../assets/micOn.png', () => ({ default: 'mic-on.png' }));
vi.mock('../assets/micOnListening.png', () => ({ default: 'mic-listening.png' }));

const renderWithRouter = (ui, { initialEntries = ['/'] } = {}) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      {ui}
    </MemoryRouter>
  );
};

describe('Header Component', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.className = '';
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Unit Tests - Basic Rendering', () => {
    it('should render with default props', () => {
      renderWithRouter(<Header />);
      
      expect(screen.getByText('Mobile-ity')).toBeInTheDocument();
      expect(screen.getByAltText('Logo')).toBeInTheDocument();
      expect(screen.getByText('Browse Games')).toBeInTheDocument();
      expect(screen.getByText('Forums')).toBeInTheDocument();
      expect(screen.getByText('Favourites')).toBeInTheDocument();
      expect(screen.getByText('Sign In')).toBeInTheDocument();
    });

    it('should render with custom title and logo', () => {
      renderWithRouter(
        <Header 
          title="Custom Title" 
          logoSrc="/custom-logo.png"
          logoAlt="Custom Logo"
        />
      );
      
      expect(screen.getByText('Custom Title')).toBeInTheDocument();
      const logo = screen.getByAltText('Custom Logo');
      expect(logo).toHaveAttribute('src', '/custom-logo.png');
    });

    it('should render custom navigation links', () => {
      const customLinks = [
        { label: 'Home', href: '/' },
        { label: 'About', href: '/about' },
      ];
      
      renderWithRouter(<Header links={customLinks} />);
      
      expect(screen.getByText('Home')).toBeInTheDocument();
      expect(screen.getByText('About')).toBeInTheDocument();
      expect(screen.queryByText('Browse Games')).not.toBeInTheDocument();
    });

    it('should render microphone icon with default state', () => {
      renderWithRouter(<Header />);
      
      const micIcon = screen.getByAltText('Microphone Enabled');
      expect(micIcon).toBeInTheDocument();
      expect(micIcon).toHaveAttribute('src', 'mic-on.png');
    });
  });

  describe('Unit Tests - Authentication State', () => {
    it('should show "Sign In" when user is not logged in', () => {
      renderWithRouter(<Header />);
      
      expect(screen.getByText('Sign In')).toBeInTheDocument();
      expect(screen.queryByText('Profile')).not.toBeInTheDocument();
    });    it('should show "Profile" when user is logged in', () => {
      localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Test User' }));
      
      renderWithRouter(<Header />);
      
      expect(screen.getByText('Profile')).toBeInTheDocument();
      expect(screen.queryByText('Sign In')).not.toBeInTheDocument();
    });
  });

  describe('Unit Tests - Voice Assistant', () => {
    it('should initialize with voice-awake class if present on body', () => {
      document.body.classList.add('voice-awake');
      
      renderWithRouter(<Header />);
      
      const micIcon = screen.getByAltText('Listening');
      expect(micIcon).toBeInTheDocument();
      expect(micIcon).toHaveAttribute('src', 'mic-listening.png');
    });

    it('should update mic icon when voice-awake event is fired', async () => {
      renderWithRouter(<Header />);
      
      let micIcon = screen.getByAltText('Microphone Enabled');
      expect(micIcon).toHaveAttribute('src', 'mic-on.png');
      
      const event = new CustomEvent('voice-awake', { 
        detail: { awake: true } 
      });
      window.dispatchEvent(event);
      
      await waitFor(() => {
        micIcon = screen.getByAltText('Listening');
        expect(micIcon).toHaveAttribute('src', 'mic-listening.png');
      });
    });

    it('should toggle mic icon when voice-awake event changes', async () => {
      renderWithRouter(<Header />);
      
      window.dispatchEvent(
        new CustomEvent('voice-awake', { detail: { awake: true } })
      );
      
      await waitFor(() => {
        expect(screen.getByAltText('Listening')).toBeInTheDocument();
      });
      
      window.dispatchEvent(
        new CustomEvent('voice-awake', { detail: { awake: false } })
      );
      
      await waitFor(() => {
        expect(screen.getByAltText('Microphone Enabled')).toBeInTheDocument();
      });
    });

    it('should handle voice-awake event errors gracefully', async () => {
      document.body.classList.add('voice-awake');
      renderWithRouter(<Header />);
      
      const event = new CustomEvent('voice-awake', { detail: null });
      window.dispatchEvent(event);
      
      await waitFor(() => {
        expect(screen.getByAltText('Listening')).toBeInTheDocument();
      });
    });

    it('should cleanup event listener on unmount', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');
      
      const { unmount } = renderWithRouter(<Header />);
      unmount();
      
      expect(removeEventListenerSpy).toHaveBeenCalledWith('voice-awake', expect.any(Function));
    });
  });

  describe('Integration Tests - Navigation', () => {
    it('should have correct href attributes for all links', () => {
      renderWithRouter(<Header />);
      
      const browseLink = screen.getByText('Browse Games').closest('a');
      const forumsLink = screen.getByText('Forums').closest('a');
      const favouritesLink = screen.getByText('Favourites').closest('a');
      const signInLink = screen.getByText('Sign In').closest('a');
      
      expect(browseLink).toHaveAttribute('href', '/browse-games');
      expect(forumsLink).toHaveAttribute('href', '/forums');
      expect(favouritesLink).toHaveAttribute('href', '/favourites');
      expect(signInLink).toHaveAttribute('href', '/account');
    });

    it('should link to profile page when logged in', () => {
      localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Test User' }));
      
      renderWithRouter(<Header />);
      
      const profileLink = screen.getByText('Profile').closest('a');
      expect(profileLink).toHaveAttribute('href', '/profile');
    });

    it('should have home link on brand logo', () => {
      renderWithRouter(<Header />);
      
      const brandLink = screen.getByText('Mobile-ity').closest('a');
      expect(brandLink).toHaveAttribute('href', '/');
    });  });

  describe('Integration Tests - Full User Flows', () => {
    it('should handle voice assistant activation while logged in', async () => {
      localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Test User' }));
      
      renderWithRouter(<Header />);
      
      expect(screen.getByText('Profile')).toBeInTheDocument();
      
      expect(screen.getByAltText('Microphone Enabled')).toBeInTheDocument();
      
      window.dispatchEvent(
        new CustomEvent('voice-awake', { detail: { awake: true } })
      );
      
      await waitFor(() => {
        expect(screen.getByText('Profile')).toBeInTheDocument();
        expect(screen.getByAltText('Listening')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility Tests', () => {
    it('should have proper semantic HTML structure', () => {
      renderWithRouter(<Header />);
      
      const header = screen.getByRole('banner');
      expect(header).toBeInTheDocument();
      
      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
    });

    it('should have alt text for all images', () => {
      renderWithRouter(<Header />);
      
      const logo = screen.getByAltText('Logo');
      const mic = screen.getByAltText('Microphone Enabled');
      
      expect(logo).toBeInTheDocument();
      expect(mic).toBeInTheDocument();
    });

    it('should update mic alt text when voice assistant is active', async () => {
      renderWithRouter(<Header />);
      
      window.dispatchEvent(
        new CustomEvent('voice-awake', { detail: { awake: true } })
      );
      
      await waitFor(() => {
        const mic = screen.getByAltText('Listening');
        expect(mic).toBeInTheDocument();
      });
    });
  });
});
