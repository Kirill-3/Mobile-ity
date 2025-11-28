import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { normalizeIconUrl } from '../utils/iconUtils';
import { normalizeTrailerUrl } from '../utils/trailerUtils';
import googlePlayIcon from '../assets/googlePlay.png';
import "../styles/GameDetails.css";

export default function GameDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= rating ? "star filled" : "star"}>★</span>
      );
    }
    return stars;
  };

  useEffect(() => {
    let mounted = true;
    const fetchGame = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/games/${id}/`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!mounted) return;

        data.icon_url = normalizeIconUrl(data.icon_url);
        data.trailer_url = normalizeTrailerUrl(data.trailer_url);

        setGame(data);
      } catch (e) {
        if (!mounted) return;
        setError(e.message || 'Failed to fetch game');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchGame();
    return () => { mounted = false; };
  }, [id]);


  if (loading) return <div className="loading">Loading game...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!game) return <div className="no-game">No game found.</div>;

  return (
    <main className="game-details-container">
      
      <button 
        onClick={() => navigate(-1)} 
        className="back-button"
      >
        Back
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
              {renderStars(game.accessibility_rating)}
              <span> {game.accessibility_rating}/5 ({game.review_count || 0} reviews)</span>
            </>
          ) : (
            'N/A'
          )}
        </p>
      </div>      {game.accessibility_features && game.accessibility_features.length > 0 && (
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
        <section className="game-section">
          <h2 className="section-title"></h2>
          <a 
            href={game.game_url} 
            target="_blank" 
            rel="noreferrer"
            className="game-link"
          >
            <img src={googlePlayIcon} alt="Get it on Google Play" className="play-icon" />
            Get it on Google Play!
          </a>
        </section>
      )}

      {/* --- Reviews Section ---*/}
      <section className="game-section reviews-section">
        <h2 className="review-title">User Reviews</h2>
        <div className="accessibility-rating-container" style={{ textAlign: 'left' }}>
          <p><strong>Accessibility Rating:</strong>{' '}
            {game.accessibility_rating ? (
              <>
                {renderStars(game.accessibility_rating)}
                <span> {game.accessibility_rating}/5 ({game.review_count || 0} reviews)</span>
              </>
          ) : (
            'N/A'
            )}
          </p>
        </div>   
        {game.reviews && game.reviews.length > 0 ? (
          <div className="reviews-list">
            {game.reviews.map((review) => (
              <div key={review.review_id} className="review-card">
                <div className="review-header">
                  <span className="review-user">{review.username}</span>
                  <span className="review-date">
                    {new Date(review.review_date).toLocaleDateString()}
                  </span>
                </div>

                <div className="review-rating">
                  <span className="review-score-text">
                    Accessibility Rating: {review.rating}/5
                  </span>
                  <div className="stars-wrapper">
                    {renderStars(review.rating)}
                  </div>
                </div>
                
                <p className="review-text">{review.review_text}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-reviews">No reviews yet for this game.</p>
        )}
      </section>

    </main>
  );
}
