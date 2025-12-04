import React, { useState, useEffect, useRef, useCallback } from "react";
import { Filter, Search, ArrowUpDown } from "lucide-react";
import { useNavigate } from "react-router";
import stringSimilarity from "string-similarity";
import "../styles/BrowseGames.css";

/**
 * BrowseGames.jsx
 * 
 * This component allows users to browse games with filtering and sorting options.
 * Features include:
 * - Searching by game title or genre
 * - Filtering by accessibility options, genres, age rating, and price
 * - Sorting by different criteria
 * - Voice commands for search and navigation
 * - Debounced API calls to reduce load
 */

 const sortOptions = [
    { value: 'accessibility_desc', label: 'Accessibility (Best)' },
    { value: 'rating_desc', label: 'General Rating (Best)' },
    { value: 'price_asc', label: 'Price (Low to High)' },
    { value: 'price_desc', label: 'Price (High to Low)' },
    { value: 'date_desc', label: 'Release Date (Newest)' },
    { value: 'date_asc', label: 'Release Date (Oldest)' },
    { value: 'popularity_desc', label: 'Popularity (Most)' },
    { value: 'popularity_asc', label: 'Popularity (Least)' }
  ];
  const ageRatingOptions = [3, 7, 12, 16, 18];

export default function BrowseGames() {
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [accessibilityOptions, setAccessibilityOptions] = useState([]);
  const [genresOptions, setGenresOptions] = useState([]);
  const [maxPriceLimit, setMaxPriceLimit] = useState(100);
  const [games, setGames] = useState([]);
  const debounceTimeout = useRef(null); 
  const navigate = useNavigate();
  const [selectedFilters, setSelectedFilters] = useState({
  searchTerm: '',
  accessibility: [],
  genres: [],
  ageRating: '',
  price: {min: 0, max: maxPriceLimit},
  sortBy: 'price_desc',
});


  // Toggle Filter Panel
  const toggleFilter = () => setIsFilterActive((prev) => !prev);

  // Handle Seacrch Term Change
  const handleSearchChange = (e) => {
  const val = e.target.value;
  setSelectedFilters(prev => ({
    ...prev,
    searchTerm: val
  }));
};

  // Handle accessibility filter changes
  const handleAccessibilityChange = (optionName) => {
  setSelectedFilters(prev => {
    const currentList = prev.accessibility;
    
    if (currentList.includes(optionName)) {
      // If already there, remove it
      return { 
        ...prev, 
        accessibility: currentList.filter(item => item !== optionName) 
      };
    } else {
      // If not there, add it
      return { 
        ...prev, 
        accessibility: [...currentList, optionName] 
      };
    }
  });
  };

  // Handle genre filter changes
  const handleGenreChange = (genreName) => {
  setSelectedFilters(prev => {
    const currentList = prev.genres;
    
    if (currentList.includes(genreName)) {
      // If already checked, remove it.
      return { 
        ...prev, 
        genres: currentList.filter(item => item !== genreName) 
      };
    } else {
      // It's empty? Add it.
      return { 
        ...prev, 
        genres: [...currentList, genreName]
      };
    }
  });
};

// Handle age rating filter changes
const handleAgeRatingChange = (optionName) => {
  setSelectedFilters(prev => {
    // If the user clicks the one that is ALREADY selected, clear it (deselect)
    if (prev.ageRating === optionName) {
      return { ...prev, ageRating: '' }; 
    } 
    // Otherwise, set it to the new value
    else {
      return { ...prev, ageRating: optionName };
    }
  });
};

const handlePriceChange = (e) => {
    const { name, value } = e.target;
    
    // Convert input to number (default to 0 if empty)
    let val = value === "" ? 0 : parseInt(value);

    // 1. Prevent negative numbers
    if (val < 0) val = 0;

    // 2. Prevent going above the Global DB Limit
    if (val > maxPriceLimit) val = maxPriceLimit;

    setSelectedFilters(prev => {
      const newPrice = { ...prev.price };

      if (name === "min") {
        // If user sets Min higher than current Max, push Max up
        newPrice.min = val;
        if (val > prev.price.max) {
             newPrice.max = val; 
        }
      } else {
        // If user sets Max lower than current Min, push Min down
        newPrice.max = val;
        if (val < prev.price.min) {
             newPrice.min = val;
        }
      }
      return { ...prev, price: newPrice };
    });
  };

  const handleSortChange = (e) => {
    const value = e.target.value;
    setSelectedFilters(prev => ({
      ...prev,
      sortBy: value
    }));
  };

  // Fetch games from API (stable reference)
  const fetchGames = useCallback(async () => {
    try {
      const params = new URLSearchParams();

      // Add Search Text
      if (selectedFilters.searchTerm) {
        params.append("search", selectedFilters.searchTerm);
      }

      // Add Price Range
      params.append("min_price", selectedFilters.price.min);
      params.append("max_price", selectedFilters.price.max);

      // Add Accessibility Options
      // Turns the array ["Blindness", "Motor"] into "&accessibility=Blindness&accessibility=Motor"
      selectedFilters.accessibility.forEach(option => {
        params.append("accessibility", option);
      });

      // Add Genres
      // Same array format as accessibility options
      selectedFilters.genres.forEach(genre => {
        params.append("genre", genre);
      });

      // Add Age Rating
      if (selectedFilters.ageRating) {
        params.append("age_rating", selectedFilters.ageRating);
      }

      // Add Sorting
      if (selectedFilters.sortBy) {
        params.append("sorting_criteria", selectedFilters.sortBy);
      }

      console.log("Fetching URL:", `http://127.0.0.1:8000/api/browse-games/?${params.toString()}`);

      const res = await fetch(`http://127.0.0.1:8000/api/browse-games/?${params.toString()}`);
      const data = await res.json();
      setGames(data);
    } catch (err) {
      console.error("Error fetching games:", err);
    }
  }, [selectedFilters]); // Reruns when filters change

  // Fetch accessibility options from API
  const fetchAccessibilityOptions = useCallback(async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/browse-games/accessibility-options/");
      const data = await res.json();
      setAccessibilityOptions(data);
    } catch (err) {
      console.error("Error fetching accessibility options:", err);
    }
  }, []);

  // Fetch genres options from API
  const fetchGenresOptions = useCallback(async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/browse-games/genres/");
      const data = await res.json();
      setGenresOptions(data);
    } catch (err) {
      console.error("Error fetching genres options:", err);
    }
  }, []);

  // Fetch max price limit from API
  const fetchMaxPrice = useCallback(async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/browse-games/max-price/");
      const data = await res.json();
      const globalMax = Math.ceil(data.max_price || 999);
      setMaxPriceLimit(globalMax);

      setSelectedFilters(prev => ({
        ...prev,
        price: { ...prev.price, max: globalMax }
      }));
    } catch (err) {
      console.error("Error fetching max price:", err);
    }
  }, []);

// const handleGameClick = async (gameId) => {
//   try {
//     await fetch(`http://localhost:8000/api/games/${gameId}/track-popularity/`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       credentials: 'include',
//     });
//   } catch (err) {
//     console.error("Tracking error:", err);
//   }
//   navigate(`/games/${gameId}`);
// };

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
    fetchAccessibilityOptions();
    fetchGenresOptions();
    fetchMaxPrice();
  }, [fetchAccessibilityOptions, fetchGenresOptions, fetchMaxPrice]);

  // Fetch games whenever filters change
  useEffect(() => {
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    debounceTimeout.current = setTimeout(() => {
      fetchGames(); 
    }, 300); 
    return () => clearTimeout(debounceTimeout.current);
  }, [selectedFilters, fetchGames]);  useEffect(() => {
    const handleVoiceCommand = (event) => {
      const { command, text } = event.detail;
      
      if (command === "open-game" && games.length > 0) {
        const gameTitles = games.map(g => g.title.toLowerCase());
        const searchText = text.toLowerCase();
        
        const { bestMatch } = stringSimilarity.findBestMatch(searchText, gameTitles);
        
        if (bestMatch.rating >= 0.5) {
          const matchedGame = games.find(
            g => g.title.toLowerCase() === bestMatch.target
          );
          
          if (matchedGame) {
            console.log("[BrowseGames] Opening game via voice:", matchedGame.title);
            navigate(`/games/${matchedGame.id}`);
          }
        } else {
          console.log("[BrowseGames] No matching game found for:", text);
        }
      }
        if (command === "search-games") {
        const searchText = text.toLowerCase();
        
        if (genresOptions.length > 0) {
          const genreNames = genresOptions.map(g => g.genre_name.toLowerCase());
          const { bestMatch } = stringSimilarity.findBestMatch(searchText, genreNames);
          
          if (bestMatch.rating >= 0.6) {
            const matchedGenre = genresOptions.find(
              g => g.genre_name.toLowerCase() === bestMatch.target
            );
            
            if (matchedGenre) {
              setSelectedFilters(prev => ({
                ...prev,
                genres: [matchedGenre.genre_name],
                searchTerm: ''
              }));
              return;
            }
          }
        }
        
        setSelectedFilters(prev => ({
          ...prev,
          searchTerm: text,
          genres: []
        }));
      }

      if (command === "show-all-games") {
        console.log("[BrowseGames] Show all games command received");
        setSelectedFilters(prev => ({
          ...prev,
          searchTerm: '',
          genres: []
        }));
      }
    };
    
    window.addEventListener("voice-command", handleVoiceCommand);
    return () => window.removeEventListener("voice-command", handleVoiceCommand);
  }, [games, navigate, genresOptions]);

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
              value={selectedFilters.searchTerm}
              onChange={handleSearchChange}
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

            
          <div className="sort-dropdown-container">
            <ArrowUpDown className="sort-icon"/>
            <select 
              className="sort-dropdown"
              value={selectedFilters.sortBy}
              onChange={handleSortChange}
            >
              {sortOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          
        </div>
      </section>

      {isFilterActive && (
      <div className='filter-panel-container'>
        <form>
          <div className="filter-group">
            
            {/* Accessibility Options */}
            <label className="filter-label">Accessibility Needs:</label>
            <div className="accessibility-checkbox-container">
              {accessibilityOptions.map((option) => {
                const isSelected = selectedFilters.accessibility.includes(option.accessibility_name);
                return (
                  <label 
                    key={option.id} 
                    className={`checkbox-item ${isSelected ? 'selected' : ''}`}
                  >
                    <input
                      type="checkbox"
                      value={option.accessibility_name}
                      checked={isSelected}
                      onChange={() => handleAccessibilityChange(option.accessibility_name)}
                    />
                    <span className="checkbox-text">{option.accessibility_name}</span>
                  </label>
                );
              })}
            </div>

            {/* Genre Options */}
            <label className="filter-label">Genres:</label>
            <div className="genres-checkbox-container">
              {genresOptions.map((option) => {
                const isSelected = selectedFilters.genres.includes(option.genre_name);
                return (
                  <label 
                    key={option.id} 
                    className={`checkbox-item ${isSelected ? 'selected' : ''}`}
                  >
                    <input
                      type="checkbox"
                      value={option.genre_name}
                      checked={isSelected}
                      onChange={() => handleGenreChange(option.genre_name)}
                    />
                    <span className="checkbox-text">{option.genre_name}</span>
                  </label>
                );
              })}
            </div>

            {/* Age Rating Options */}
            <label className="filter-label">Age Rating:</label>
            <div className="age-checkbox-container">
              {ageRatingOptions.map((rating) => {
                const isSelected = selectedFilters.ageRating === rating;
                return (
                  <label 
                    key={rating} 
                    className={`checkbox-item ${isSelected ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="ageRating"
                      value={rating}
                      checked={isSelected}
                      onChange={() => handleAgeRatingChange(rating)}
                    />
                    <span className="checkbox-text">PEGI {rating}+</span>
                  </label>
                );
              })}
            </div>

            {/* Price Inputs */}
            <div className="filter-group price-filter-group">
              <label className="filter-label">Price Range (£)</label>
              <div className="price-inputs-row">
                <div className="price-field">
                  <label className="price-label-small">Min</label>
                  <input
                    type="number"
                    name="min"
                    value={selectedFilters.price.min}
                    onChange={handlePriceChange}
                    className="price-input"
                    min="0"
                    max={maxPriceLimit}
                    placeholder="0"
                  />
                </div>
                <span className="price-separator">—</span>
                <div className="price-field">
                  <label className="price-label-small">Max</label>
                  <input
                    type="number"
                    name="max"
                    value={selectedFilters.price.max}
                    onChange={handlePriceChange}
                    className="price-input"
                    min="0"
                    max={maxPriceLimit}
                    placeholder={maxPriceLimit}
                  />
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
      )}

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
