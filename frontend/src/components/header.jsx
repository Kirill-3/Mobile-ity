import React, { useEffect, useState } from 'react'
import './Header.css'
import micOn from '../assets/micOn.png'
import micOnListening from '../assets/micOnListening.png'
import { Link } from 'react-router'

export default function Header({
  title = 'Mobile-ity',
  logoSrc = '/vite.svg',
  micSrc = micOn,
  micAlt = 'Microphone Enabled',
  logoAlt = 'Logo',
  links = [
    { label: 'Browse Games', href: '/browse-games' },
    { label: 'Forums', href: '/forums' },
    { label: 'Favourites', href: '/favourites' },
    { label: 'Sign In', href: '/account' },
  ],
}) {
  const [voiceAwake, setVoiceAwake] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      try {
        setVoiceAwake(Boolean(e?.detail?.awake));
      } catch (err) {
        setVoiceAwake(document.body.classList.contains('voice-awake'))
      }
    }

    setVoiceAwake(document.body.classList.contains('voice-awake'))
    window.addEventListener('voice-awake', handler)
    return () => window.removeEventListener('voice-awake', handler)
  }, [])

  return (
    <header className="navbar">
      <nav className="navbar-inner">

        <Link className="brand" to="/">
          <img src={logoSrc} alt={logoAlt} width="32" height="32" />
          <span className="brand-title">{title}</span>
        </Link>

        <div className="nav-center">
          <input type="search" placeholder="Search..." aria-label="Search" />
        </div>

        <ul className="nav-links">
          {links.map((l, i) => (
            <li key={i}>
              <Link to={l.href}>{l.label}</Link>
            </li>
          ))}
          <li>
            <Link to="#">
              <img src={voiceAwake ? micOnListening : micSrc} alt={voiceAwake ? 'Listening' : micAlt} width="32" height="32" />
            </Link>
          </li>
        </ul>

      </nav>
    </header>
  )
}
