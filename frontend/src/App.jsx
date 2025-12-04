// src/App.jsx
import './styles/App.css';
import Header from './components/header.jsx';
import Footer from './components/footer.jsx';
import BrowseGames from './pages/BrowseGames.jsx';
import Forums from './pages/Forums.jsx';
import Threads from './pages/Threads.jsx';
import Thread from './pages/Thread.jsx';
import Favourites from './pages/Favourites.jsx';
import Account from './pages/Account.jsx';
import Register from './pages/Register.jsx';
import GameDetails from './pages/GameDetails.jsx';
import Profile from './pages/Profile.jsx';
import PopularGamesSlideshow from './components/PopularGamesSlideshow.jsx';
import Speech from './components/speech.jsx';
import MicPermissionChecker from './components/MicPermissionChecker.jsx';
import { Routes, Route } from 'react-router';

/**
 * Main App component that sets up routing and global layout.
 *
 * @component
 * @returns {JSX.Element} The app layout including header, footer, and routed pages
 */
function App() {
  return (
    <>
      <Header />
      <Speech />
      <MicPermissionChecker />

      <Routes>
        {/* Home Page */}
        <Route
          path="/"
          element={
            <>
              <div className="app top-layout">
                <section className="welcome-section">
                  <h1>Welcome to Mobile-ity</h1>
                  <p>
                    Mobile-ity is your hub for discovering games designed with accessibility in mind.
                    Whether you're looking for titles that support specific accessibility features or
                    want to read honest reviews from players with real experiences, Mobile-ity makes
                    it easy to find games that suit your needs. Explore, learn, and play - accessibly.
                  </p>
                </section>
                <hr className="divider" />
              </div>
              <section className="popular-games">
                <h1>Popular Games</h1>
                <PopularGamesSlideshow />
              </section>
            </>
          }
        />

        {/* Browse Games */}
        <Route path="/browse-games" element={<BrowseGames />} />

        {/* Forums */}
        <Route path="/forums" element={<Forums />} />                               {/* Forum categories */}
        <Route path="/forums/:categorySlug" element={<Threads />} />               {/* Threads in a category */}
        <Route path="/forums/:categorySlug/:threadSlug" element={<Thread />} />    {/* Single thread */}

        {/* User-related Pages */}
        <Route path="/favourites" element={<Favourites />} />
        <Route path="/account" element={<Account />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />

        {/* Game Details */}
        <Route path="/games/:id" element={<GameDetails />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;
