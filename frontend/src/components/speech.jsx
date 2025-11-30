import { useEffect, useState, useRef } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useNavigate } from "react-router";
import stringSimilarity from "string-similarity";

/**
 * Speech
 *
 * Global speech assistant that runs continuously and provides a wake-word driven command flow.
 *
 * Behavior:
 * - Starts continuous speech recognition on mount and aborts on unmount.
 * - Listens for a wake phrase (e.g. "hey platform") using fuzzy matching and direct inclusion.
 * - When awake, performs fuzzy command matching against configured commands and navigates using react-router's useNavigate.
 * - Emits a `voice-awake` CustomEvent and toggles `document.body.classList` so other UI can react (for example, switch a mic icon).
 * - Resets transcripts periodically and enforces an awake timeout to return to passive listening.
 *
 * Notes:
 * - This component does not render UI (returns null) and should be mounted once at app-level (e.g. inside App.jsx).
 * - It relies on browser speech APIs and will require microphone permissions.
 *
 * @returns {null}
 */
export default function Speech() {
  const [isAwake, setIsAwake] = useState(false);
  const [lastTranscript, setLastTranscript] = useState("");
  const [lastCommandTime, setLastCommandTime] = useState(null);
  const commandTimeoutRef = useRef(null);
  const { transcript, resetTranscript } = useSpeechRecognition();
  const navigate = useNavigate();
  const WAKE_WORD = "hey platform";    
  const WAKE_THRESHOLD = 0.7;
  const COMMAND_THRESHOLD = 0.6;
  const COMMANDS = {
    "browse games": "/browse-games",
    "forums": "/forums",
    "favourites": "/favourites",
    "account": "/account",
    "home": "/",
    "back": "back",
    "go back": "back"
  };
  const GAME_PREFIXES = ["open", "play", "launch", "start"];
  const SEARCH_PREFIXES = ["search for", "search", "find", "look for", "show me"];
  const SHOW_ALL_COMMANDS = ["show all games", "all games", "show all", "clear search"];

  useEffect(() => {
    SpeechRecognition.startListening({
      continuous: true,
      language: "en-GB",
    });
    return () => SpeechRecognition.abortListening();
  }, []);

  const fuzzyFindBestCommand = (text) => {
    const keys = Object.keys(COMMANDS);
    const { bestMatch } = stringSimilarity.findBestMatch(text, keys);
    if (bestMatch.rating >= COMMAND_THRESHOLD) {
      console.log("[Speech] Fuzzy matched command:", bestMatch.target, "rating:", bestMatch.rating);
      return bestMatch.target;
    }
    return null;
  };
  useEffect(() => {
    if (!transcript) return;

    const text = transcript.toLowerCase().trim();
    console.log("[Speech] transcript:", text, "awake:", isAwake);    
    const wakeRating = stringSimilarity.compareTwoStrings(text, WAKE_WORD);
    if (wakeRating >= WAKE_THRESHOLD || text.includes(WAKE_WORD)) {
      console.log("[Speech] Wake word detected:", text, "(rating:", wakeRating, ")");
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
      console.log("[Speech] Processing command:", finalText);      const gameCommandMatch = GAME_PREFIXES.find(prefix => 
        finalText.startsWith(prefix + " ") || finalText === prefix
      );      if (gameCommandMatch) {
        const gameName = finalText.replace(gameCommandMatch, "").trim();
        
        if (gameName) {
          console.log("[Speech] Game open command detected:", gameName);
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
          console.log("[Speech] Search command detected:", searchQuery);
          window.dispatchEvent(new CustomEvent('voice-command', { 
            detail: { command: "search-games", text: searchQuery } 
          }));
          resetTranscript();
          setLastCommandTime(Date.now());
          return;
        }
      }

      const showAllMatch = SHOW_ALL_COMMANDS.some(cmd => 
        finalText === cmd || stringSimilarity.compareTwoStrings(finalText, cmd) >= 0.7
      );
      if (showAllMatch) {
        console.log("[Speech] Show all games command detected");
        window.dispatchEvent(new CustomEvent('voice-command', { 
          detail: { command: "show-all-games" } 
        }));
        resetTranscript();
        setLastCommandTime(Date.now());
        return;
      }
      
      const matched = fuzzyFindBestCommand(finalText);
      if (matched) {
        if (COMMANDS[matched] === "back") {
          console.log("[Speech] Navigating back");
          navigate(-1);
        } else {
          console.log("[Speech] Navigating to:", COMMANDS[matched]);
          navigate(COMMANDS[matched]);
        }
        resetTranscript();
        setLastCommandTime(Date.now()); 
        return;
      }
    }, 1000);

  }, [transcript, isAwake, navigate, resetTranscript]);  useEffect(() => {
    if (!isAwake) return;
    console.log('[Speech] Awake timeout started, lastCommandTime:', lastCommandTime);
    const timer = setTimeout(() => {
      console.log('[Speech] Awake timeout fired - setting isAwake=false');
      setIsAwake(false);
      setLastCommandTime(null); // Reset command time
    }, 15000);

    return () => {
      clearTimeout(timer);
      console.log('[Speech] Awake timeout cleared');
    };
  }, [isAwake, lastCommandTime]);
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isAwake) {
        console.log('[Speech] Resetting transcript');
        resetTranscript();
      } else {
        console.log('[Speech] Skipping transcript reset - platform is awake');
      }
    }, 15000); 

    return () => clearInterval(interval);
  }, [isAwake, resetTranscript]);

  useEffect(() => {
    try {
      console.log('[Speech] dispatching voice-awake event, awake:', isAwake);
      window.dispatchEvent(new CustomEvent('voice-awake', { detail: { awake: isAwake } }));
      if (isAwake) document.body.classList.add('voice-awake'); else document.body.classList.remove('voice-awake');
    } catch (e) {
      console.error('[Speech] failed to dispatch voice-awake event', e);
    }
  }, [isAwake]);

  return null;
}
