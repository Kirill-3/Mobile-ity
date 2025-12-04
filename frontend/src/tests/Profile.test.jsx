import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Profile from '../pages/Profile';

/**
 * @file Profile.test.jsx
 * @description Integration test suite for the Profile component.
 * Tests cover data loading, profile editing, accessibility management,
 * security settings (account deletion), and authentication state handling.
 */

// Mock the global fetch API
global.fetch = vi.fn();

/**
 * Mocks the browser's localStorage API.
 * Provides a temporary in-memory store for user session data during tests.
 * @type {Object}
 */
const mockLocalStorage = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();

// Overwrite the global localStorage with the mock
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

/**
 * Mocks the window.location object.
 * Used to verify page reloads and navigation redirects.
 * @type {Object}
 */
const mockLocation = { href: '', reload: vi.fn() };
Object.defineProperty(window, 'location', { value: mockLocation, writable: true });

/**
 * Mock data representing the user object stored in localStorage.
 * @type {Object}
 */
const mockUserLS = {
  user: {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    isAdmin: false
  }
};

/**
 * Mock data representing the user object returned from the backend API.
 * @type {Object}
 */
const mockApiUser = {
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  isAdmin: false
};

/**
 * Mock list of available accessibility options from the system.
 * @type {Array<Object>}
 */
const mockOptions = [
  { accessibility_id: 1, accessibility_name: 'Visual Aid' },
  { accessibility_id: 2, accessibility_name: 'Audio Assist' }
];

/**
 * Mock data representing the user's currently selected accessibility preferences.
 * @type {Object}
 */
const mockUserOptions = {
  selected_ids: [1]
};

/**
 * Configures the global `fetch` mock with default successful responses.
 * * Handles specific API routes:
 * - `/api/user/profile/` (GET): Returns `mockApiUser`
 * - `/accessibility-options/` (GET): Returns `mockOptions`
 * - `/user/accessibility/` (GET): Returns `mockUserOptions`
 * - Default: Returns a generic success status
 */
const setupDefaultMocks = () => {
  global.fetch.mockImplementation((url, options) => {
    if (url.includes('/api/user/profile/') && (!options || options.method === 'GET')) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => mockApiUser,
      });
    }
    if (url.includes('/accessibility-options/')) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => mockOptions,
      });
    }
    if (url.includes('/user/accessibility/') && (!options || options.method === 'GET')) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => mockUserOptions,
      });
    }
    return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({ status: 'success' }),
    });
  });
};

describe('Profile Component', () => {
  /**
   * Setup run before each test case.
   * Clears mocks, resets localStorage, resets location, and applies default fetch mocks.
   */
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocalStorage.clear();
    mockLocation.href = ''; 
    setupDefaultMocks();
  });

  /**
   * Teardown run after each test case.
   * Ensures real timers are restored if fake timers were used.
   */
  afterEach(() => {
    vi.useRealTimers();
  });

  /**
   * @test Verifies that the loading indicator is displayed while data is being fetched.
   */
  it('shows loading state initially', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    // Delay resolution indefinitely to test loading state
    global.fetch.mockImplementation(() => new Promise(() => {}));
    render(<Profile />);
    expect(screen.getByText('Loading your account...')).toBeInTheDocument();
  });

  /**
   * @test Verifies the component handles the absence of user data in localStorage.
   */
  it('shows error if no user is found in localStorage', async () => {
    render(<Profile />);
    await waitFor(() => {
      expect(screen.getByText('No user found. Please log in.')).toBeInTheDocument();
    });
  });

  /**
   * @test Verifies error handling when the profile data API request fails (500 error).
   * Also tests the "Retry Connection" functionality.
   */
  it('handles API fetch error on load', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    global.fetch.mockImplementation((url) => {
        if(url.includes('/api/user/profile/')) {
            return Promise.resolve({
                ok: false,
                status: 500,
                statusText: 'Server Error'
            });
        }
        return Promise.resolve({ ok: true, json: async () => [] });
    });
    render(<Profile />);
    await waitFor(() => {
      expect(screen.getByText(/Could not load data/i)).toBeInTheDocument();
    });
    const retryBtn = screen.getByText('Retry Connection');
    fireEvent.click(retryBtn);
    expect(window.location.reload).toHaveBeenCalled();
  });

  /**
   * @test Verifies that user data is correctly rendered when API calls succeed.
   */
  it('renders user data successfully', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    render(<Profile />);
    await waitFor(() => {
      expect(screen.getByText('Welcome back,')).toBeInTheDocument();
      expect(screen.getByText('testuser')).toBeInTheDocument();
      expect(screen.getByDisplayValue('testuser')).toBeDisabled();
    });
  });

  /**
   * @test Tests the "Edit Profile" flow, including enabling inputs, changing values,
   * sending the PUT request, and updating localStorage.
   */
  it('handles profile editing flow (success)', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    global.fetch.mockImplementation(async (url, options) => {
        if (url.includes('/api/user/profile/') && options?.method === 'PUT') {
            return {
                ok: true,
                json: async () => ({ ...mockApiUser, username: 'newusername' })
            };
        }
        // Passthrough for other calls triggered during render
        if (url.includes('/user/profile/')) return { ok: true, json: async () => mockApiUser };
        if (url.includes('options')) return { ok: true, json: async () => mockOptions };
        if (url.includes('accessibility')) return { ok: true, json: async () => mockUserOptions };
        return { ok: true, json: async () => ({}) };
    });

    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Edit Profile'));
    const userInput = screen.getByDisplayValue('testuser');
    expect(userInput).not.toBeDisabled();
    fireEvent.change(userInput, { target: { value: 'newusername' } });
    fireEvent.click(screen.getByText('Save Changes'));
    await waitFor(() => {
      expect(screen.getByText('Profile updated successfully!')).toBeInTheDocument();
    });
    const stored = JSON.parse(mockLocalStorage.getItem('user'));
    expect(stored.user.username).toBe('newusername');
  });

  /**
   * @test Verifies that clicking "Cancel" during editing reverts changes and disables inputs.
   */
  it('handles profile editing cancellation', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Edit Profile'));
    const userInput = screen.getByDisplayValue('testuser');
    fireEvent.change(userInput, { target: { value: 'changed' } })
    fireEvent.click(screen.getByText('Cancel'));
    expect(screen.getByDisplayValue('testuser')).toBeInTheDocument();
  });

  /**
   * @test Verifies that API errors during profile save (e.g., 400 Bad Request) are displayed to the user.
   */
  it('handles profile save failure', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    global.fetch.mockImplementation(async (url, options) => {
        if (options?.method === 'PUT') {
            return {
                ok: false,
                status: 400,
                json: async () => ({ error: 'Username taken' })
            };
        }
        if (url.includes('/user/profile/')) return { ok: true, json: async () => mockApiUser };
        return { ok: true, json: async () => [] };
    });
    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Save Changes'));
    await waitFor(() => {
      expect(screen.getByText('Username taken')).toBeInTheDocument();
    });
  });

  /**
   * @test Tests toggling accessibility options and sending the updated list to the backend.
   */
  it('toggles and saves accessibility options', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    
    // Navigate to Accessibility tab
    fireEvent.click(screen.getByText('Accessibility Needs'));
    await waitFor(() => expect(screen.getByText('Visual Aid')).toBeInTheDocument());
    
    // Toggle option
    fireEvent.click(screen.getByText('Audio Assist'));
    
    const postSpy = vi.spyOn(global, 'fetch');
    const saveBtn = screen.getByText('Save Preferences');
    fireEvent.click(saveBtn);
    
    await waitFor(() => {
      expect(screen.getByText('Accessibility needs saved successfully!')).toBeInTheDocument();
    });
    
    // Verify POST payload
    expect(postSpy).toHaveBeenCalledWith(
      expect.stringContaining('/api/user/accessibility/'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ user_id: 1, accessibility_ids: [1, 2] })
      })
    );
  });

  /**
   * @test Verifies error handling when saving accessibility preferences fails.
   */
  it('handles accessibility save failure', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    global.fetch.mockImplementation(async (url, options) => {
        if (url.includes('/user/accessibility/') && options?.method === 'POST') {
            return { ok: false, status: 500 };
        }
        if (url.includes('/user/profile/')) return { ok: true, json: async () => mockApiUser };
        if (url.includes('options')) return { ok: true, json: async () => mockOptions };
        if (url.includes('accessibility')) return { ok: true, json: async () => mockUserOptions };
        return { ok: true, json: async () => ({}) };
    });
    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Accessibility Needs'));
    await waitFor(() => expect(screen.getByText('Visual Aid')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Save Preferences'));
    await waitFor(() => {
      expect(screen.getByText('Failed to save settings.')).toBeInTheDocument();
    });
  });

  /**
   * @test Verifies the UI state when no accessibility options are returned from the API.
   */
  it('handles empty accessibility options list', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    global.fetch.mockImplementation(async (url) => {
        if (url.includes('accessibility-options')) return { ok: true, json: async () => [] };
        if (url.includes('/user/profile/')) return { ok: true, json: async () => mockApiUser };
        if (url.includes('/user/accessibility/')) return { ok: true, json: async () => ({ selected_ids: [] }) };
        return { ok: true, json: async () => ({}) };
    });
    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Accessibility Needs'));
    await waitFor(() => {
        expect(screen.getByText('No options available to select.')).toBeInTheDocument();
    });
  });

  /**
   * @test Verifies navigation to the Security settings tab.
   */
  it('navigates to security tab', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Security'));
    await waitFor(() => {
        expect(screen.getByText('Security Settings')).toBeInTheDocument();
        expect(screen.getByText('Delete Account')).toBeInTheDocument();
    });
  });

  /**
   * @test Tests the account deletion flow:
   * 1. Click Delete (initial).
   * 2. Verify confirmation prompt.
   * 3. Click Confirm.
   * 4. Verify LocalStorage is cleared and user is redirected.
   */
  it('handles account deletion flow (success)', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Security'));
    const deleteBtn = await screen.findByText('Delete Account');
    fireEvent.click(deleteBtn);
    expect(screen.getByText(/Are you sure you want to delete your account/)).toBeInTheDocument();
    const deleteButtons = screen.getAllByText('Delete Account');
    const confirmBtn = deleteButtons[deleteButtons.length - 1];
    fireEvent.click(confirmBtn);
    await waitFor(() => {
      expect(mockLocalStorage.getItem('user')).toBeNull();
      expect(mockLocation.href).toBe('/account');
    });
  });

  /**
   * @test Verifies that cancelling the account deletion prompt hides the confirmation message.
   */
  it('handles account deletion cancellation', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Security'));
    const deleteBtn = await screen.findByText('Delete Account');
    fireEvent.click(deleteBtn);
    expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Cancel'));
    await waitFor(() => {
        expect(screen.queryByText(/Are you sure you want to delete/)).not.toBeInTheDocument();
    });
  });

  /**
   * @test Verifies error handling when the account deletion API call fails.
   */
  it('handles account deletion failure', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    global.fetch.mockImplementation(async (url, options) => {
        if (options?.method === 'DELETE') {
            return {
                ok: false,
                status: 400,
                json: async () => ({ error: 'Delete failed' })
            };
        }
        if (url.includes('/user/profile/')) return { ok: true, json: async () => mockApiUser };
        return { ok: true, json: async () => [] };
    });
    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Security'));
    const deleteBtn = await screen.findByText('Delete Account');
    fireEvent.click(deleteBtn);
    const deleteButtons = screen.getAllByText('Delete Account');
    const confirmBtn = deleteButtons[deleteButtons.length - 1];
    fireEvent.click(confirmBtn);
    await waitFor(() => {
        expect(screen.getByText('Delete failed')).toBeInTheDocument();
    });
  });

  /**
   * @test Tests the user logout flow:
   * 1. Click Log Out.
   * 2. Verify confirmation modal.
   * 3. Confirm logout.
   * 4. Verify LocalStorage is cleared and user is redirected.
   */
  it('handles logout flow', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    render(<Profile />);
    await waitFor(() => screen.getByText('Log Out'));
    fireEvent.click(screen.getByText('Log Out'));
    expect(screen.getByText('Are you sure you want to log out?')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Log Off'));
    await waitFor(() => {
        expect(mockLocalStorage.getItem('user')).toBeNull();
        expect(mockLocation.href).toBe('/account');
    });
  });
});