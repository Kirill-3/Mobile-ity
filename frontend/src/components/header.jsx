import './Header.css'
import micOn from '../assets/micOn.png'
import { Fragment } from 'react'

export default function Header({
  title = 'Mobile-ity',
  logoSrc = '/vite.svg',
  micSrc = micOn,
  micAlt = 'Microphone Enabled',
  logoAlt = 'Logo',
  links = [
    { label: 'Browse Games', href: '#' },
    { label: 'Forums', href: '#' },
    { label: 'Favourites', href: '#' },
    { label: 'Sign In', href: '#' },
  ],
}) {
  return (
    <header className="navbar" role="banner">
      <nav className="navbar-inner" aria-label="Main">
        <a className="brand" href="#">
          <img src={logoSrc} alt={logoAlt} width="32" height="32" />
          <span className="brand-title">{title}</span>
        </a>

        <div className="nav-center">
          <form className="nav-search" onSubmit={(e) => e.preventDefault()}>
            <input type="search" placeholder="Search..." aria-label="Search" />
          </form>
        </div>

        <ul className="nav-links">
          {links.map((l, i) => (
            <li key={i}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
          <li key="mic">
            <a href="#">
              <img src={micSrc} alt={micAlt} width="50" height="30" />
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}