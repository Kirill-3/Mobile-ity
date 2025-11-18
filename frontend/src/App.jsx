import './App.css'
import React, { useState, useEffect } from 'react'
import Header from './components/Header.jsx'
import { Routes, Route, useNavigate } from 'react-router'

import BrowseGames from './pages/BrowseGames.jsx'
import Forums from './pages/Forums.jsx'
import Favourites from './pages/Favourites.jsx'
import Account from './pages/Account.jsx'
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';



function App() {
  const [redirectUrl, setRedirectUrl] = useState("")

  const commands = [
    {
      command: ["Open *"],
      callback: redirectPage => {
        const normalized = String(redirectPage || '').trim().toLowerCase();
        console.log('[Speech] Command detected, redirectPage:', redirectPage, 'normalized:', normalized)
        setRedirectUrl(normalized)
      },
    },
  ];

  const { transcript, listening, resetTranscript } = useSpeechRecognition({ commands })

  useEffect(() => {
    console.log('[Speech] transcript changed:', transcript)
  }, [transcript])

  useEffect(() => {
    console.log('[Speech] listening state changed:', listening)
  }, [listening])

  const pages = ["home", "forums", "favourites", "account", "browse games"]
  const urls = {
    home: "/",
    forums: "/forums",
    favourites: "/favourites",
    account: "/account",
    "browse games": "/browse-games",
  }

  useEffect(() => {
    if (!transcript) return;
    const t = String(transcript || '').trim().toLowerCase();
    if (pages.includes(t)) {
      console.log('[Speech] transcript matched page:', t)
      setRedirectUrl(t)
      SpeechRecognition.abortListening()
      if (typeof resetTranscript === 'function') resetTranscript()
    }
  }, [transcript, resetTranscript])

  const navigate = useNavigate();

  useEffect(() => {
    if (!redirectUrl) return;
    console.log('[Speech] navigation effect, redirectUrl:', redirectUrl)
    if (pages.includes(redirectUrl)) {
      const dest = urls[redirectUrl]
      console.log('[Speech] navigating to', dest)
      navigate(dest)
      setRedirectUrl("")
    } else {
      console.log('[Speech] could not find page for:', redirectUrl)
      setRedirectUrl("")
    }
  }, [redirectUrl, navigate])

  if (!SpeechRecognition.browserSupportsSpeechRecognition()) {
    console.log('[Speech] Browser does not support Speech Recognition')
    return null
  }

  const startListening = () => {
    console.log('[Speech] startListening called')
    SpeechRecognition.startListening({ continuous: true, language: 'en-UK' })
    console.log('[Speech] startListening invoked SpeechRecognition.startListening with continuous:true')
  }

  const abortListening = () => {
    console.log('[Speech] abortListening called')
    SpeechRecognition.abortListening()
  }

  return (
    <>
      <Header />

      <Routes>
        <Route path="/" element={
          <>
            <div className="app top-layout">
              <section className="welcome-section">
                <h1>Welcome to Mobile-ity</h1>
                <p>Mobile-ity is your hub for discovering games designed with accessibility in mind. Whether you're looking for titles that support specific accessibility features or want to read honest reviews from players with real experiences, Mobile-ity makes it easy to find games that suit your needs.
                Explore, learn, and play - accessibly.</p>
              </section>

              <hr className="divider" />
            </div>
          </>
        } />
        <Route path="/browse-games" element={<BrowseGames />} />
        <Route path="/forums" element={<Forums />} />
        <Route path="/favourites" element={<Favourites />} />
        <Route path="/account" element={<Account />} />
      </Routes>

      <p id="transcript">Transcript: {transcript}</p>
      <p id="debug">Debug redirectUrl: {String(redirectUrl)}</p>
      <button onClick={startListening}>Start</button>
      <button onClick={abortListening}>Abort</button>


    </>
  )
}

export default App
