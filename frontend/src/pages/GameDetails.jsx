import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { normalizeIconUrl } from '../utils/iconUtils';
import { normalizeTrailerUrl } from '../utils/trailerUtils';
import StarRating from '../components/StarRating';
import { useAuth } from '../hooks/useAuth';
import { useFavourite } from '../hooks/useFavourite';
import googlePlayIcon from '../assets/googlePlay.png';
import "../styles/GameDetails.css";

/**
 * GameDetails page component that displays detailed information about a specific game.
 * Shows game trailer, cover image, description, accessibility features, ratings, and purchase link.
 * Allows users to add/remove the game from their favourites.
 * 
 * @component
 * @returns {JSX.Element} The game details page with comprehensive game information
 */
export default function GameDetails() {
  const { id } = useParams();
  const navigate = useNavigate();    
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const { userId } = useAuth();
  const { isFavourited, favouriteLoading, toggleFavourite } = useFavourite(userId, id);

  useEffect(() => {
    let mounted = true;
    
    /**
     * Fetches game details from the API based on the game ID from URL parameters.
     * Normalizes icon and trailer URLs for proper display.
     * 
     * @async
     * @function fetchGame
     */
    const fetchGame = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/games/${id}/`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!mounted) return;        data.icon_url = normalizeIconUrl(data.icon_url);
        data.trailer_url = normalizeTrailerUrl(data.trailer_url);

        setGame(data);
      } catch (e) {      } finally {
        if (mounted) setLoading(false);
      }
    };
    
    fetchGame();
    return () => { mounted = false; };
  }, [id]);

  if (loading) return <div className="loading">Loading game...</div>;
  if (!game) return <div className="no-game">No game found.</div>;

  // Track popularity on download link click
const handleDownloadClick = async (e) => {
 try {
      const res = await fetch(`/api/games/${id}/track-popularity/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        }
      });

      if (res.ok) { // if successful retrieve score
        const data = await res.json();
        if (data.new_score !== undefined) { // get new score
            setGame(prev => ({ ...prev, popularity: data.new_score }));
        }
      }
    } catch (err) {
      console.error("Tracking error:", err);
    }
  };
  return (
    <main className="game-details-container">
        <button 
        onClick={() => navigate(-1)} 
        className="back-button"
      >
        Back
      </button>      <button
        onClick={toggleFavourite}
        disabled={favouriteLoading}
        className={`favourite-button ${isFavourited ? 'favourited' : ''}`}
        aria-label={isFavourited ? 'Remove from favourites' : 'Add to favourites'}
      >
        {favouriteLoading ? '...' : isFavourited ? '❤️ Favourited' : '🤍 Add to Favourites'}
      </button>

      <h1 className="game-title">{game.title}</h1>

      {game.trailer_url && (
        <section className="game-section trailer-section">
          <h2 className="section-title"></h2>
          <div className="trailer-wrapper">
            <iframe 
              className="trailer-iframe"
              src={game.trailer_url}
              title={`${game.title} trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </section>
      )}      {game.icon_url && (
        <img 
          src={game.icon_url} 
          alt={game.title} 
          className="game-cover"
        />
      )}      <div className="accessibility-rating-container">
        <p><strong>Accessibility Rating:</strong>{' '}
          {game.accessibility_rating ? (
            <>
              <StarRating rating={game.accessibility_rating} />
              <span> ({game.accessibility_rating}) ({game.review_count || 0} reviews)</span>
            </>
          ) : (
            'N/A'
          )}
        </p>
      </div>{game.accessibility_features && game.accessibility_features.length > 0 && (
        <section className="game-section">
          <h2 className="section-title-accessibility">Accessibility Features</h2>
          <ul className="accessibility-features-list">
            {game.accessibility_features.map((feature, index) => (
              <li key={index} className="accessibility-feature-item">
                {feature}
              </li>
            ))}
          </ul>
        </section>
      )}

      {game.genre_name && (
        <section className="game-section genre-section">
          <h2 className="section-title-accessibility">Genre</h2>
          <div className="genre-tag">{game.genre_name}</div>
        </section>
      )}

      <section className="game-section">
        <h2 className="section-title">Description</h2>
        <p className="game-description">{game.description}</p></section><section className="game-meta">
        <p><strong>Developer:</strong> {game.developer || 'Unknown'}</p>
        <p><strong>Release date:</strong> {game.release_date || 'Unknown'}</p>
        <p><strong>Price:</strong> {game.price != null ? `£${game.price}` : 'Free'}</p>
        <p><strong>Age rating:</strong> {game.age_rating ?? 'N/A'}</p>        
      </section>
  
      {game.game_url && (
        <section className="game-section download-section">
          <a 
            href={game.game_url} 
            target="_blank" 
            rel="noreferrer"
            className="game-link"
            onClick={handleDownloadClick}
          >
            <img src={googlePlayIcon} alt="Get it on Google Play" className="play-icon" />
            Get it on Google Play!
          </a>
          <p className="popularity-score">Popularity: {game.popularity}</p>
        </section>
      )}

    </main>
  );
}
