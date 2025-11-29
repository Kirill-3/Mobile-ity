import '../styles/header.css'
import micOn from '../assets/micOn.png'
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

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

        <div className="nav-center">
          <input type="search" placeholder="Search..." aria-label="Search" />
        </div>

        <ul className="nav-links">
          {navigationLinks.map((l, i) => (
            <li key={i}>
              <Link to={l.href}>{l.label}</Link>
            </li>
          ))}
          <li>
            <Link to="#">
              <img src={micSrc} alt={micAlt} width="50" height="30" />
            </Link>
          </li>
        </ul>

      </nav>
    </header>
  )
}
