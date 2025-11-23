import { useEffect, useState } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useNavigate } from "react-router";
import stringSimilarity from "string-similarity";

export default function VoiceAssistant() {
  const [isAwake, setIsAwake] = useState(false);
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
    "home": "/"
  };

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
      resetTranscript();
      return;
    }

    if (!isAwake) return;

    const matched = fuzzyFindBestCommand(text);
    if (matched) {
      console.log("[Speech] Navigating to:", COMMANDS[matched]);
      navigate(COMMANDS[matched]);
      resetTranscript();
      setIsAwake(false);
      return;
    }

  }, [transcript, isAwake, navigate, resetTranscript]);

  useEffect(() => {
    if (!isAwake) return;
    console.log('[Speech] Awake timeout started');
    const timer = setTimeout(() => {
      console.log('[Speech] Awake timeout fired - setting isAwake=false');
      setIsAwake(false);
    }, 15000);

    return () => {
      clearTimeout(timer);
      console.log('[Speech] Awake timeout cleared');
    };
  }, [isAwake]);

  useEffect(() => {
    const interval = setInterval(() => {
      console.log('[Speech] Resetting transcript');
      resetTranscript();
    }, 15000); 

    return () => clearInterval(interval);
  }, []);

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
