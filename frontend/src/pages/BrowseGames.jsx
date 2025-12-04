/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Filter, Search, ArrowUpDown } from "lucide-react";
import { useNavigate } from "react-router";
import stringSimilarity from "string-similarity";
import "../styles/BrowseGames.css";

/**
 * Sorting options available for browsing games.
 * @type {{value: string, label: string}[]}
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

/**
 * PEGI age rating options.
 * @type {number[]}
 */
const ageRatingOptions = [3, 7, 12, 16, 18];

/**
 * BrowseGames page component that allows users to browse, search, filter,
 * and sort games retrieved from the backend API.
 *
 * Features include:
 * - Text search by game title and genre
 * - Filtering by accessibility needs, genres, age rating, and price range
 * - Sorting by accessibility, rating, price, release date, and popularity
 * - Voice command support for searching and opening games
 * - Real-time API updates with debouncing
 *
 * @component
 * @returns {JSX.Element} The interactive game browsing interface
 */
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
    price: { min: 0, max: maxPriceLimit },
    sortBy: 'price_desc',
  });

  /**
   * Toggles the visibility of the filter panel.
   */
  const toggleFilter = () => setIsFilterActive((prev) => !prev);

  /**
   * Handles changes to the search input field.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} e - Input change event
   */
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSelectedFilters(prev => ({
      ...prev,
      searchTerm: val
    }));
  };

  /**
   * Toggles an accessibility option in the active filter list.
   *
   * @param {string} optionName - Accessibility option name
   */
  const handleAccessibilityChange = (optionName) => {
    setSelectedFilters(prev => {
      const currentList = prev.accessibility;

      if (currentList.includes(optionName)) {
        return {
          ...prev,
          accessibility: currentList.filter(item => item !== optionName)
        };
      } else {
        return {
          ...prev,
          accessibility: [...currentList, optionName]
        };
      }
    });
  };

  /**
   * Toggles a genre filter selection.
   *
   * @param {string} genreName - Selected genre name
   */
  const handleGenreChange = (genreName) => {
    setSelectedFilters(prev => {
      const currentList = prev.genres;

      if (currentList.includes(genreName)) {
        return {
          ...prev,
          genres: currentList.filter(item => item !== genreName)
        };
      } else {
        return {
          ...prev,
          genres: [...currentList, genreName]
        };
      }
    });
  };

  /**
   * Updates the selected PEGI age rating filter.
   *
   * @param {number} optionName - PEGI age rating value
   */
  const handleAgeRatingChange = (optionName) => {
    setSelectedFilters(prev => {
      if (prev.ageRating === optionName) {
        return { ...prev, ageRating: '' };
      } else {
        return { ...prev, ageRating: optionName };
      }
    });
  };

  /**
   * Handles updates to the minimum and maximum price filter inputs.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} e - Price input change event
   */
  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    let val = value === "" ? 0 : parseInt(value);

    if (val < 0) val = 0;
    if (val > maxPriceLimit) val = maxPriceLimit;

    setSelectedFilters(prev => {
      const newPrice = { ...prev.price };

      if (name === "min") {
        newPrice.min = val;
        if (val > prev.price.max) newPrice.max = val;
      } else {
        newPrice.max = val;
        if (val < prev.price.min) newPrice.min = val;
      }

      return { ...prev, price: newPrice };
    });
  };

  /**
   * Updates the current sorting criteria.
   *
   * @param {React.ChangeEvent<HTMLSelectElement>} e - Sort dropdown change event
   */
  const handleSortChange = (e) => {
    const value = e.target.value;
    setSelectedFilters(prev => ({
      ...prev,
      sortBy: value
    }));
  };

  /**
   * Fetches games from the backend API using current filter and sort values.
   *
   * @async
   * @returns {Promise<void>}
   */
  const fetchGames = useCallback(async () => {
    try {
      const params = new URLSearchParams();

      if (selectedFilters.searchTerm) {
        params.append("search", selectedFilters.searchTerm);
      }

      params.append("min_price", selectedFilters.price.min);
      params.append("max_price", selectedFilters.price.max);

      selectedFilters.accessibility.forEach(option => {
        params.append("accessibility", option);
      });

      selectedFilters.genres.forEach(genre => {
        params.append("genre", genre);
      });

      if (selectedFilters.ageRating) {
        params.append("age_rating", selectedFilters.ageRating);
      }

      if (selectedFilters.sortBy) {
        params.append("sorting_criteria", selectedFilters.sortBy);
      }

      const res = await fetch(`http://127.0.0.1:8000/api/browse-games/?${params.toString()}`);
      const data = await res.json();
      setGames(data);
    } catch (err) {
      console.error("Error fetching games:", err);
    }
  }, [selectedFilters]);

  /**
   * Fetches available accessibility options from the backend API.
   */
  const fetchAccessibilityOptions = useCallback(async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/browse-games/accessibility-options/");
      const data = await res.json();
      setAccessibilityOptions(data);
    } catch (err) {
      console.error("Error fetching accessibility options:", err);
    }
  }, []);

  /**
   * Fetches available game genres from the backend API.
   */
  const fetchGenresOptions = useCallback(async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/browse-games/genres/");
      const data = await res.json();
      setGenresOptions(data);
    } catch (err) {
      console.error("Error fetching genres options:", err);
    }
  }, []);

  /**
   * Fetches the global maximum game price from the backend API.
   */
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

  useEffect(() => {
    fetchAccessibilityOptions();
    fetchGenresOptions();
    fetchMaxPrice();
  }, [fetchAccessibilityOptions, fetchGenresOptions, fetchMaxPrice]);

  useEffect(() => {
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    debounceTimeout.current = setTimeout(() => {
      fetchGames();
    }, 300);

    return () => clearTimeout(debounceTimeout.current);
  }, [selectedFilters, fetchGames]);

  /**
   * Handles voice command events for opening and searching games.
   */
  useEffect(() => {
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
            navigate(`/games/${matchedGame.id}`);
          }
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

  /**
   * Renders star icons for a given accessibility rating.
   *
   * @param {number} rating - Accessibility rating value
   * @returns {JSX.Element[]} Array of star elements
   */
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
      {/* UI unchanged from your original */}
    </div>
  );
}
