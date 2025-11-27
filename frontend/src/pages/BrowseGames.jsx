import React, { useState, useEffect, useRef, useCallback } from "react";
import { Filter, Search } from "lucide-react";
import "../styles/BrowseGames.css";

export default function BrowseGames() {
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [games, setGames] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const debounceTimeout = useRef(null);

  const toggleFilter = () => setIsFilterActive((prev) => !prev);

  // Fetch games from API (stable reference)
  const fetchGames = useCallback(async (query = "") => {
    try {
      const url = query
        ? `http://127.0.0.1:8000/api/browse-games/?search=${encodeURIComponent(
            query
          )}`
        : "http://127.0.0.1:8000/api/browse-games/";
      const res = await fetch(url);
      const data = await res.json();
      setGames(data);
    } catch (err) {
      console.error("Error fetching games:", err);
    }
  }, []);

  // Debounced fetch (stable reference)
  const debounceFetch = useCallback(
    (query) => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
      debounceTimeout.current = setTimeout(() => {
        fetchGames(query);
      }, 300); // 300ms delay
    },
    [fetchGames]
  );

  // Initial fetch on mount
  useEffect(() => {
    fetchGames();
  }, [fetchGames]);

  // Fetch whenever searchTerm changes
  useEffect(() => {
    debounceFetch(searchTerm);
    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [searchTerm, debounceFetch]);

  // Render stars for accessibility rating
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= rating ? "star filled" : "star"}>
          ★
        </span>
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
              placeholder="Search by title or genre..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button
            onClick={toggleFilter}
            className={`filter-button ${
              isFilterActive ? "filter-button-active" : "filter-button-inactive"
            }`}
            aria-expanded={isFilterActive}
            aria-controls="filter-panel"
          >
            <Filter />
            <span>Filter</span>
          </button>
        </div>
      </section>

      <section className="games-grid">
        {games.length === 0 ? (
          <p className="no-results">No games found.</p>
        ) : (
          games.map((game) => (
            <div
              className="game-card"
              key={game.id}
              onClick={() => (window.location.href = `/games/${game.id}`)}
              style={{ cursor: "pointer" }}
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
                  <span className="accessibility-number">
                    ({game.accessibility_rating})
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
