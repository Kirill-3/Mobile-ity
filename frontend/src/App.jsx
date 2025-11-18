import './App.css'
import Header from './components/Header.jsx'
import { Routes, Route } from 'react-router'
import Footer from './components/footer.jsx'

import BrowseGames from './pages/BrowseGames.jsx'
import Forums from './pages/Forums.jsx'
import Favourites from './pages/Favourites.jsx'
import Account from './pages/Account.jsx'


function App() {
  return (
    <>
      <Header />

      <Routes>
        <Route path="/" element={<div className="center-page">Hello World</div>} />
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