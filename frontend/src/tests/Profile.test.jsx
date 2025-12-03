import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Profile from '../pages/Profile';

global.fetch = vi.fn();
const mockLocalStorage = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });
const mockLocation = { href: '', reload: vi.fn() };
Object.defineProperty(window, 'location', { value: mockLocation, writable: true });
const mockUserLS = {
  user: {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    isAdmin: false
  }
};
const mockApiUser = {
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  isAdmin: false
};
const mockOptions = [
  { accessibility_id: 1, accessibility_name: 'Visual Aid' },
  { accessibility_id: 2, accessibility_name: 'Audio Assist' }
];
const mockUserOptions = {
  selected_ids: [1]
};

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
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocalStorage.clear();
    mockLocation.href = ''; 
    setupDefaultMocks();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows loading state initially', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    global.fetch.mockImplementation(() => new Promise(() => {}));
    render(<Profile />);
    expect(screen.getByText('Loading your account...')).toBeInTheDocument();
  });

  it('shows error if no user is found in localStorage', async () => {
    render(<Profile />);
    await waitFor(() => {
      expect(screen.getByText('No user found. Please log in.')).toBeInTheDocument();
    });
  });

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

  it('renders user data successfully', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    render(<Profile />);
    await waitFor(() => {
      expect(screen.getByText('Welcome back,')).toBeInTheDocument();
      expect(screen.getByText('testuser')).toBeInTheDocument();
      expect(screen.getByDisplayValue('testuser')).toBeDisabled();
    });
  });

  it('handles profile editing flow (success)', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    global.fetch.mockImplementation(async (url, options) => {
        if (url.includes('/api/user/profile/') && options?.method === 'PUT') {
            return {
                ok: true,
                json: async () => ({ ...mockApiUser, username: 'newusername' })
            };
        }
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

  it('toggles and saves accessibility options', async () => {
    mockLocalStorage.setItem('user', JSON.stringify(mockUserLS));
    render(<Profile />);
    await waitFor(() => screen.getByText('Edit Profile'));
    fireEvent.click(screen.getByText('Accessibility Needs'));
    await waitFor(() => expect(screen.getByText('Visual Aid')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Audio Assist'));
    const postSpy = vi.spyOn(global, 'fetch');
    const saveBtn = screen.getByText('Save Preferences');
    fireEvent.click(saveBtn);
    await waitFor(() => {
      expect(screen.getByText('Accessibility needs saved successfully!')).toBeInTheDocument();
    });
    expect(postSpy).toHaveBeenCalledWith(
      expect.stringContaining('/api/user/accessibility/'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ user_id: 1, accessibility_ids: [1, 2] })
      })
    );
  });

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