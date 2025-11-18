import './App.css'
import React, { useState } from 'react'
import Header from './components/Header.jsx'
import { Routes, Route } from 'react-router'

import BrowseGames from './pages/BrowseGames.jsx'
import Forums from './pages/Forums.jsx'
import Favourites from './pages/Favourites.jsx'
import Account from './pages/Account.jsx'
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';



function App() {
  const commands = [
    {
      command: ["Open *"],
      callback: redirectPage => setRedirectUrl(redirectPage),
    },
  ];

  const { transcript } = useSpeechRecognition({ commands })
  const [redirectUrl, setRedirectUrl] = useState("")
  const pages = ["home", "forums", "favourites", "account", "browse games"]
  const urls = {
    home: "/",
    forums: "/forums",
    favourites: "/favourites",
    account: "/account",
    "browse games": "/browse-games",
  }

  if (!SpeechRecognition.browserSupportsSpeechRecognition()) {
    return null
  }

  let redirect = ""

  if (redirectUrl) {
    if (pages.includes(redirectUrl)) {
      redirect = <Redirect to={urls[redirectUrl]} />
    } else {
      redirect = <p>Could not find page: {redirectUrl}</p>
    }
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
        {redirect}
      </Routes>

      <p id="transcript">Transcript: {transcript}</p>
      <button onClick={SpeechRecognition.startListening}>Start</button>
      <button onClick={SpeechRecognition.abortListening}>Abort</button>


    </>
  )
}

export default App
