import { useEffect, useState } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useNavigate } from "react-router-dom";

export default function VoiceAssistant() {
  const [isAwake, setIsAwake] = useState(false);
  const navigate = useNavigate();
  const { transcript, resetTranscript, listening } = useSpeechRecognition();

  useEffect(() => {
    console.log('[Speech] mounting VoiceAssistant - starting listening');
    SpeechRecognition.startListening({
      continuous: true,
      language: "en-UK"
    });
    return () => {
      console.log('[Speech] unmounting VoiceAssistant - aborting listening');
      SpeechRecognition.abortListening();
    };
  }, []);

  useEffect(() => {
    console.log('[Speech] listening state:', listening);
  }, [listening]);

  useEffect(() => {
    if (!transcript) return;

    const text = transcript.toLowerCase().trim();
    console.log('[Speech] transcript received:', text, 'isAwake:', isAwake);

    const WAKE = 'hello platform';

    const processCommand = (t) => {
      if (!t) return false;
      if (t.includes('browse games')) {
        console.log('[Speech] Command matched: browse games -> navigating');
        navigate('/browse-games');
        return true;
      }
      if (t.includes('forums')) {
        console.log('[Speech] Command matched: forums -> navigating');
        navigate('/forums');
        return true;
      }
      if (t.includes('favourites')) {
        console.log('[Speech] Command matched: favourites -> navigating');
        navigate('/favourites');
        return true;
      }
      if (t.includes('account')) {
        console.log('[Speech] Command matched: account -> navigating');
        navigate('/account');
        return true;
      }
      if (t.includes('home')) {
        console.log('[Speech] Command matched: home -> navigating');
        navigate('/');
        return true;
      }
      return false;
    };

    if (text.includes(WAKE)) {
      console.log('[Speech] Wake word detected in transcript:', text);
      setIsAwake(true);

      const parts = text.split(WAKE);
      const after = parts[1] ? parts[1].trim() : '';
      if (after) {
        console.log('[Speech] Found text after wake word:', after);
        const handled = processCommand(after);
        if (handled) {
          console.log('[Speech] Command handled from same transcript after wake word');
          resetTranscript();
          setIsAwake(false);
          return;
        }
      }

      resetTranscript();
      return;
    }

    if (!isAwake) {
      console.log('[Speech] Not awake - ignoring transcript:', text);
      return;
    }

    const handled = processCommand(text);
    if (handled) {
      console.log('[Speech] Command processed while awake - resetting state');
      setIsAwake(false);
      resetTranscript();
    } else {
      console.log('[Speech] No command matched for transcript while awake:', text);
    }
  }, [transcript, isAwake, navigate, resetTranscript]);

  return null;
}
