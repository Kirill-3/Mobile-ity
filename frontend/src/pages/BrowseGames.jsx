import React, { useState } from 'react';
import { Filter, Search} from 'lucide-react';
import './BrowseGames.css';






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

          <div className='filter-panel-container'>
            <form>
                <label>filter panel under construction</label>

              {/* <label>
                Accessibility:
                <select name="accessibility" value={selectedFilters.accessibility} onChange={handleFilterChange}>
                  <option value="">All</option>
                  {FILTER_OPTIONS.accessibility.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label> */}

              {/* <label>
                Genre:
                <select name="genres" value={selectedFilters.genres} onChange={handleFilterChange}>
                  <option value="">All</option>
                  {FILTER_OPTIONS.genres.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label> */}

              {/* <label>
                Price:
                <select name="price" value={selectedFilters.price} onChange={handleFilterChange}>
                  <option value="">All</option>
                  {FILTER_OPTIONS.price.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label> */}

              {/* <label>
                Age Rating:
                <select name="ageRating" value={selectedFilters.ageRating} onChange={handleFilterChange}>
                  <option value="">All</option>
                  {FILTER_OPTIONS.ageRating.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label> */}
            </form>
          </div>


      </section>
    </div>
  );
};