import '../styles/header.css'
import micOn from '../assets/micOn.png'
import micOnListening from '../assets/micOnListening.png'
import { Link, useLocation } from 'react-router'
import { useEffect, useState } from "react";


/**
 * Header component for the application.
 *
 * @param {Object} props
 * @param {string} [props.title='Mobile-ity'] - The title text displayed next to the logo.
 * @param {string} [props.logoSrc='/vite.svg'] - URL for the logo image.
 * @param {string} [props.micSrc] - URL for the default microphone icon image.
 * @param {string} [props.micAlt='Microphone Enabled'] - Alt text for the microphone icon.
 * @param {string} [props.logoAlt='Logo'] - Alt text for the logo image.
 * @param {{label: string, href: string}[]} [props.links] - Array of navigation links displayed in the header.
 *
 * Behaviour:
 * - Listens for a 'voice-awake' CustomEvent (detail.awake) and toggles the mic icon when the voice assistant becomes active.
 * - Reads document.body.classList.contains('voice-awake') on mount to pick up existing awake state.
 *
 * @returns {JSX.Element} The header element containing branding, search, navigation links and mic icon.
 */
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

    // 1. Add State to track login
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();

  // 2. Check LocalStorage whenever the page changes
  useEffect(() => {
    const user = localStorage.getItem("user");
    setIsLoggedIn(!!user);
  }, [location]);

  // 3. Create a modified list of links based on login state
  const navigationLinks = links.map(link => {
    if (link.href === '/account' || link.href === '/profile') {
      return isLoggedIn 
        ? { label: 'Profile', href: '/profile' }
        : { label: 'Sign In', href: '/account' };
    }
    return link;
  });

  return (
    <header className="navbar">
      <nav className="navbar-inner">
          <Link className="brand" to="/">
            <img src={logoSrc} alt={logoAlt} width="32" height="32" />
            <span className="brand-title">{title}</span>
          </Link>

        <ul className="nav-links">
          {navigationLinks.map((l, i) => (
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
