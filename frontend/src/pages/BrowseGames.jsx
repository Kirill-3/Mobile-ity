import React, { useState } from 'react';
import { Filter, Search, Grid3x3 } from 'lucide-react';
import './BrowseGames.css';

const FILTER_OPTIONS = {
  accessibility: [
    "Learning Disabilities", "Blindness & Low Vision", "Colour Blindness", 
    "Speech Disabilities", "Hearing Impairments", "Motor Difficulties"
  ],
  genres: [
    "Shooter", "Action-Adventure", "Battle Royale", "Puzzle", 
    "Horror", "Racing", "RPG", "Strategy", "Sports"
  ],
  price: [
    "Free to Play", "Under $10", "Under $30", "$30 - $60", "$60+"
  ],
  ageRating: [
    "PEGI 3", "PEGI 7", "PEGI 12", "PEGI 16", "PEGI 18"
  ]
};

// Mock data for games
const MOCK_GAMES = [
  { id: 1, title: "Cyber-Racer X", category: "Action", rating: 4.5, icon: "🚀" },
  { id: 2, title: "Mystic Realm", category: "RPG", rating: 4.8, icon: "🧙" },
  { id: 3, title: "Galaxy Siege", category: "Strategy", rating: 4.1, icon: "🛰️" },
  { id: 4, title: "Doodle Dash", category: "Casual", rating: 3.9, icon: "🖍️" },
  { id: 5, title: "Shadow Arena", category: "Fighting", rating: 4.7, icon: "⚔️" },
  { id: 6, title: "Puzzle Peak", category: "Puzzle", rating: 4.3, icon: "🧩" },
];



export default function BrowseGames() {
  // State of filter panel (active/inactive)
  const [isFilterActive, setIsFilterActive] = useState(false);

  // State to Track Selected Filters
  const [selectedFilters, setSelectedFilters] = useState({
    accessibility: [],
    genres: [],
    price: [],
    ageRating: []
  });

  // // Toggles the filter panel state
  const toggleFilter = () => {
    setIsFilterActive(prev => !prev);
  };

  return (
    <div className="app top-layout">
      <section className="browse-games-header">
        <h1>Browse Games</h1>
          <div className="search-and-filter-button-container">
            <div className="search-input-container">
              <Search/>
                <input
                type="text"
                placeholder="Search by title or category..."
                className="search-input"
              />
            </div>

              <button
                onClick={toggleFilter}
                className={`filter-button ${isFilterActive ?
                  'filter-button-active'
                  : 'filter-button-inactive'
                }`}
                aria-expanded={isFilterActive}
                aria-controls="filter-panel"
              >
                <Filter className="" />
                <span>Filter</span>
              </button>
          </div>
          {/* <div className='filter-panel-container'>
            {isFilterActive && (
              <div id="filter-panel" className="filter-panel">


              </div>
            )}
          </div> */}


      </section>
    </div>
  );
};


