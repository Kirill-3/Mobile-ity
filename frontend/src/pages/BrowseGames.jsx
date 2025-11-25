import React, { useState } from 'react';
import { Filter, Search, Grid3x3 } from 'lucide-react';
import '../styles/BrowseGames.css';

export default function BrowseGames() {
  // State of filter panel (active/inactive)
  const [isFilterActive, setIsFilterActive] = useState(false);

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
      
<h1>Hello</h1>


      </section>
    </div>
  );
};


