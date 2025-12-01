import { render, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import Speech from '../components/speech';

const mockResetTranscript = vi.fn();
const mockTranscript = { current: '' };

vi.mock('react-speech-recognition', () => ({
  default: {
    startListening: vi.fn(),
    abortListening: vi.fn(),
  },
  useSpeechRecognition: () => ({
    transcript: mockTranscript.current,
    resetTranscript: mockResetTranscript,
  }),
}));

const mockNavigate = vi.fn();
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../utils/speechUtils', () => ({
  fuzzyFindBestCommand: vi.fn(),
  detectWakeWord: vi.fn(),
  matchesAnyCommand: vi.fn(),
}));

vi.mock('../utils/speechCommands', () => ({
  WAKE_WORD: 'hey platform',
  WAKE_THRESHOLD: 0.7,
  COMMAND_THRESHOLD: 0.7,
  COMMANDS: {
    'browse games': '/browse-games',
    'forums': '/forums',
    'favourites': '/favourites',
    'account': '/account',
    'home': '/',
    'back': 'back',
    'go back': 'back',
  },
  GAME_PREFIXES: ['open', 'play', 'launch', 'start'],
  SEARCH_PREFIXES: ['search for', 'find', 'look for', 'show me'],
  SHOW_ALL_COMMANDS: ['show all games', 'all games', 'show all', 'clear search'],
}));

import SpeechRecognition from 'react-speech-recognition';
import { fuzzyFindBestCommand, detectWakeWord, matchesAnyCommand } from '../utils/speechUtils';

const renderWithRouter = (ui) => {
  return render(
    <MemoryRouter>
      {ui}
    </MemoryRouter>
  );
};

describe('Speech Component', () => {
  beforeEach(() => {
    mockTranscript.current = '';
    mockNavigate.mockClear();
    mockResetTranscript.mockClear();
    vi.clearAllMocks();
    document.body.className = '';
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  it('should start continuous speech recognition on mount', () => {
    renderWithRouter(<Speech />);

    expect(SpeechRecognition.startListening).toHaveBeenCalledWith({
      continuous: true,
      language: 'en-GB',
    });
  });

  it('should stop speech recognition on unmount', () => {
    const { unmount } = renderWithRouter(<Speech />);

    unmount();

    expect(SpeechRecognition.abortListening).toHaveBeenCalled();
  });
  it('should detect wake word and enter awake state', async () => {
    detectWakeWord.mockReturnValue(true);
    
    renderWithRouter(<Speech />);

    mockTranscript.current = 'hey platform';
    
    const { rerender } = renderWithRouter(<Speech />);
    rerender(<Speech />);

    await waitFor(() => {
      expect(document.body.classList.contains('voice-awake')).toBe(true);
      expect(mockResetTranscript).toHaveBeenCalled();
    });
  });
});
