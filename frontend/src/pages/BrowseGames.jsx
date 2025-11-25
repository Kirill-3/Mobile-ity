import React, { useState, useEffect } from 'react';
import { Filter, Search } from 'lucide-react';
import '../styles/BrowseGames.css';

export default function BrowseGames() {
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [games, setGames] = useState([]);

  const toggleFilter = () => {
    setIsFilterActive(prev => !prev);
  };

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/browse-games/")
      .then(res => res.json())
      .then(data => setGames(data))
      .catch(err => console.error("Error fetching games:", err));
  }, []);

  // Render stars for accessibility rating
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= rating ? "star filled" : "star"}>★</span>
      );
    }
    return stars;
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
            onClick={() => window.location.href = `/games/${game.id}`}
            style={{ cursor: 'pointer' }}
          >
            <img
              src={`http://127.0.0.1:8000${game.icon_url}`}
              alt={game.title}
              className="game-image"
            />
            <p className="game-title">{game.title}</p>
            <div className="game-accessibility">
              <p className="accessibility-label">Accessibility Rating</p>
              <div className="accessibility-stars">
                {renderStars(game.accessibility_rating)}
                <span className="accessibility-number">({game.accessibility_rating})</span>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div> 
  );
}
