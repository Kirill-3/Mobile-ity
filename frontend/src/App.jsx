import './App.css'
import Header from './components/Header.jsx'
import { Routes, Route, useNavigate } from 'react-router'
import Footer from './components/footer.jsx'

import BrowseGames from './pages/BrowseGames.jsx'
import Forums from './pages/Forums.jsx'
import Favourites from './pages/Favourites.jsx'
import Account from './pages/Account.jsx'
import Speech from "./components/speech.jsx"
import MicPermissionChecker from './components/MicPermissionChecker.jsx'




import PopularGamesSlideshow from './components/PopularGamesSlideshow.jsx';

function App() {

  const slideImages = [
      { url: '/popular-games/minecraft.jpg', caption: 'Minecraft' },
      { url: '/popular-games/candy-crush.jpg', caption: 'Candy Crush' },
      { url: '/popular-games/clash-royale.jpg', caption: 'Clash Royale' },
    ];
  return (
    <>
      <Header />
      <Speech />
      <MicPermissionChecker />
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
            <section className="popular-games">
              <h1>Popular Games</h1>
              <PopularGamesSlideshow slides={slideImages} />

            </section>

      
          </>
        } />
        <Route path="/browse-games" element={<BrowseGames />} />
        <Route path="/forums" element={<Forums />} />
        <Route path="/favourites" element={<Favourites />} />
        <Route path="/account" element={<Account />} />
      </Routes>

      <Footer />
      

    </>
  )
}

export default App
