import React, { useState, useEffect } from 'react';
import { Filter, Search } from 'lucide-react';
import '../styles/BrowseGames.css';
import { useNavigate } from 'react-router-dom';

export default function BrowseGames() {
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [games, setGames] = useState([]);
  const navigate = useNavigate();

  const toggleFilter = () => {
    setIsFilterActive(prev => !prev);
  };

  // Fetch games from backend
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/browse-games/")
      .then(res => res.json())
      .then(data => setGames(data))
      .catch(err => console.error("Error fetching games:", err));
  }, []);

  // Navigate to game details page
  const goToGame = (id) => {
    navigate(`/games/${id}`);
  };

  return (
    <div className="app top-layout">
      <section className="browse-games-header">
        <h1>Browse Games</h1>
        <div className="search-and-filter-button-container">
          <div className="search-input-container">
            <Search />
            <input
              type="text"
              placeholder="Search by title or category..."
              className="search-input"
            />
          </div>

          <button
            onClick={toggleFilter}
            className={`filter-button ${isFilterActive ? 'filter-button-active' : 'filter-button-inactive'}`}
            aria-expanded={isFilterActive}
            aria-controls="filter-panel"
          >
            <Filter />
            <span>Filter</span>
          </button>
        </div>
      </section>

      <section className="games-grid">
        {games.map((game) => (
          <div 
            className="game-card" 
            key={game.id} 
            onClick={() => goToGame(game.id)}
            style={{ cursor: 'pointer' }}
          >
            <img
              src={`http://127.0.0.1:8000${game.icon_url}`}
              alt={game.title}
              className="game-image"
            />
            <p className="game-title">{game.title}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
