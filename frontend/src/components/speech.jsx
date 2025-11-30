import { useEffect, useState, useRef } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useNavigate } from "react-router";
import { 
  WAKE_WORD, 
  WAKE_THRESHOLD, 
  COMMAND_THRESHOLD, 
  COMMANDS, 
  GAME_PREFIXES, 
  SEARCH_PREFIXES, 
  SHOW_ALL_COMMANDS 
} from "../utils/speechCommands";
import { fuzzyFindBestCommand, detectWakeWord, matchesAnyCommand } from "../utils/speechUtils";

/**
 * Speech
 * 
 * A global voice assistant component that enables hands-free navigation and control through
 * continuous speech recognition with wake-word activation.
 *
 * @component
 * 
 * @description
 * This component provides a wake-word driven voice command interface for the application.
 * It listens continuously for a wake phrase and then processes voice commands for:
 * - Navigation between pages (home, browse games, forums, favourites, account)
 * - Opening specific games by title
 * - Searching and filtering games by title or genre
 * - Showing all games (clearing filters)
 * - Going back to the previous page
 *
 * @features
 * **Wake Word Detection:**
 * - Listens for "hey platform" using fuzzy string matching
 * - Activates listening mode for 15 seconds after wake word is detected
 * 
 * **Voice Commands:**
 * - **Navigation:** "browse games", "forums", "favourites", "account", "home", "back"/"go back"
 * - **Game Opening:** "open [game name]", "play [game name]", "launch [game name]", "start [game name]"
 * - **Search:** "search for [query]", "find [query]", "look for [query]", "show me [query]"
 * - **Show All:** "show all games", "all games", "show all", "clear search"
 * 
 * **Events Dispatched:**
 * - `voice-awake` - Fires when wake state changes, includes `{awake: boolean}` in detail
 * - `voice-command` - Fires for game-specific commands, includes `{command: string, text: string}` in detail
 * 
 * **Visual Feedback:**
 * - Adds/removes `voice-awake` class to document.body when wake state changes
 * - Allows UI components to react to voice assistant state
 *
 * @behavior
 * - Starts continuous speech recognition on component mount
 * - Stops speech recognition on component unmount
 * - Uses 1-second debounce for command processing to improve accuracy
 * - Automatically resets transcript every 15 seconds when not awake
 * - Returns to sleep mode after 15 seconds of inactivity when awake
 * - All commands use fuzzy matching to handle pronunciation variations
 *
 * @requires
 * - Browser support for Web Speech API
 * - Microphone permissions granted by user
 * - react-speech-recognition package
 * - string-similarity package for fuzzy matching
 *
 * @mounting
 * Should be mounted once at the app level (e.g., in App.jsx) to provide
 * global voice control throughout the application.
 *
 * @returns {null} This component does not render any UI elements
 */
export default function Speech() {
  const [isAwake, setIsAwake] = useState(false);
  const [lastTranscript, setLastTranscript] = useState("");
  const [lastCommandTime, setLastCommandTime] = useState(null);
  const commandTimeoutRef = useRef(null);
  const { transcript, resetTranscript } = useSpeechRecognition();
  const navigate = useNavigate();
  useEffect(() => {
    SpeechRecognition.startListening({
      continuous: true,
      language: "en-GB",
    });
    return () => SpeechRecognition.abortListening();
  }, []);

  useEffect(() => {
    if (!transcript) return;

    const text = transcript.toLowerCase().trim();
    if (detectWakeWord(text, WAKE_WORD, WAKE_THRESHOLD)) {
      setIsAwake(true);
      setLastCommandTime(Date.now());
      resetTranscript();
      return;
    }

    if (!isAwake) return;

    if (commandTimeoutRef.current) {
      clearTimeout(commandTimeoutRef.current);
    }

    commandTimeoutRef.current = setTimeout(() => {
      const finalText = transcript.toLowerCase().trim();
      
      const gameCommandMatch = GAME_PREFIXES.find(prefix => 
        finalText.startsWith(prefix + " ") || finalText === prefix
      );
      
      if (gameCommandMatch) {
        const gameName = finalText.replace(gameCommandMatch, "").trim();
        
        if (gameName) {
          window.dispatchEvent(new CustomEvent('voice-command', { 
            detail: { command: "open-game", text: gameName } 
          }));
          resetTranscript();
          setLastCommandTime(Date.now());
          return;
        }
      }      
      
      const searchCommandMatch = SEARCH_PREFIXES.find(prefix => 
        finalText.startsWith(prefix + " ") || finalText === prefix
      );
      if (searchCommandMatch) {
        const searchQuery = finalText.replace(searchCommandMatch, "").trim();
        
        if (searchQuery) {
          window.dispatchEvent(new CustomEvent('voice-command', { 
            detail: { command: "search-games", text: searchQuery } 
          }));
          resetTranscript();
          setLastCommandTime(Date.now());
          return;
        }
      }      if (matchesAnyCommand(finalText, SHOW_ALL_COMMANDS)) {
        window.dispatchEvent(new CustomEvent('voice-command', { 
          detail: { command: "show-all-games" } 
        }));
        resetTranscript();
        setLastCommandTime(Date.now());
        return;
      }
      
      const matched = fuzzyFindBestCommand(finalText, COMMANDS, COMMAND_THRESHOLD);
      if (matched) {
        if (COMMANDS[matched] === "back") {
          navigate(-1);
        } else {
          navigate(COMMANDS[matched]);
        }
        resetTranscript();
        setLastCommandTime(Date.now()); 
        return;
      }
    }, 1000);

  }, [transcript, isAwake, navigate, resetTranscript]);  useEffect(() => {
    if (!isAwake) return;
    const timer = setTimeout(() => {
      setIsAwake(false);
      setLastCommandTime(null);
    }, 15000);

    return () => clearTimeout(timer);
  }, [isAwake, lastCommandTime]);  useEffect(() => {
    const interval = setInterval(() => {
      if (!isAwake) {
        resetTranscript();
      }
    }, 15000); 

    return () => clearInterval(interval);
  }, [isAwake, resetTranscript]);
  useEffect(() => {
    try {
      window.dispatchEvent(new CustomEvent('voice-awake', { detail: { awake: isAwake } }));
      if (isAwake) document.body.classList.add('voice-awake'); 
      else document.body.classList.remove('voice-awake');
    } catch (e) {
    }
  }, [isAwake]);

  return null;
}
