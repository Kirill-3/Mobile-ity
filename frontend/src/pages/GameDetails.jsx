import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { normalizeIconUrl } from '../utils/iconUtils';
import { normalizeTrailerUrl } from '../utils/trailerUtils';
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
  const [error, setError] = useState(null);
  // --- New Review State ---
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const user = JSON.parse(localStorage.getItem("user"))?.user; // Check if login
  const formatRating = (val) => {const num = parseFloat(val);
    return isNaN(num) ? 'N/A' : num.toFixed(2);};

  // Check for logged in user on mount
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const userData = JSON.parse(userStr);
        setCurrentUser(userData.user || userData); 
      } catch (e) {
        console.error("Failed to parse user", e);
      }
    }
  }, []);

  const renderStars = (ratingVal) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= ratingVal ? "star filled" : "star"}>★</span>
      );
    }
    return stars;
  };

  // changed for review section to allow page to refresh after a review is submitted
  const fetchGame = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/games/${id}/`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      
      data.icon_url = normalizeIconUrl(data.icon_url);
      data.trailer_url = normalizeTrailerUrl(data.trailer_url);

      setGame(data);
    } catch (e) {
      setError(e.message || 'Failed to fetch game');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGame();
  }, [id]);

  // Handle Review Submission
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      alert("You must be logged in to review!");
      return;
    }
    setIsSubmitting(true);
    try {
        const response = await fetch(`/api/games/${id}/reviews/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: currentUser.id,
                rating: parseInt(rating),
                review_text: text
            })
        });
        if (response.ok) {
            // Clear form and hide it
            setText("");
            setRating(5);
            setShowForm(false);
            // Refresh game data to show new review and updated average
            await fetchGame(); 
        } else {
            const err = await response.json();
            alert(err.error || "Failed to submit review");
        }
    } catch (err) {
        console.error(err);
        alert("An error occurred");
    } finally {
        setIsSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Loading game...</div>;
  if (!game) return <div className="no-game">No game found.</div>;

  // Track popularity on download link click
const handleDownloadClick = async (e) => {
 try {
      const res = await fetch(`/api/games/${game.id}/track-popularity/`, {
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
              {renderStars(game.accessibility_rating)}
              <span> {formatRating(game.accessibility_rating)}/5 ({game.review_count || 0} reviews)</span>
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
        <p className="game-description">{game.description}</p></section>
        <section className="game-meta">
        <p><strong>Developer:</strong> {game.developer || 'Unknown'}</p>
        <p><strong>Release date:</strong> {game.release_date || 'Unknown'}</p>
        <p><strong>Price:</strong> {game.price != null ? `£${game.price}` : 'Free'}</p>
        <p><strong>Age rating:</strong> {game.age_rating ?? 'N/A'}</p>        
      </section>
  
      {game.game_url && (
        <section className="game-section download-section download-row-container">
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

      {/* --- Reviews Section ---*/}
      <section className="game-section reviews-section">
        <div className="reviews-header-row">
            <h2 className="review-title" style={{margin: 0}}>User Reviews</h2>
            <button 
                className="add-review-btn"
                onClick={() => {
                    if (!currentUser) {
                        setShowLoginModal(true);
                    } else {
                        setShowForm(!showForm);
                    }
                }}
            >
                {showForm ? 'Cancel Review' : 'Add a Review'}
            </button>
        </div>
        <div className="accessibility-rating-container" style={{ textAlign: 'left', marginTop: '10px', marginBottom: '20px' }}>
            {game.accessibility_rating ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <p style={{ fontWeight: 'bold', fontSize: '1.2rem', margin: 0 }}>
                  Overall Accessibility Rating: {formatRating(game.accessibility_rating)}/5
                </p>
                <div className="stars-wrapper">
                    {renderStars(parseFloat(game.accessibility_rating))}
                </div>
                <span style={{ color: '#666', fontSize: '0.9rem' }}>
                    ({game.review_count} reviews)
                </span>
              </div>
            ) : (
              <p>Overall Accessibility Rating: N/A (0 reviews)</p>
            )}
        </div>
        
        {/* --- REVIEW SUBMISSION FORM --- */}
        {showForm && (
            <div className="review-form-container">
                <h3>Write a Review</h3>
                <form onSubmit={handleSubmitReview}>
                    <div className="form-group">
                        <label>Accessibility Rating (1-5):</label>
                        <div className="star-input-wrapper">
                           <select 
                             value={rating} 
                             onChange={(e) => setRating(e.target.value)}
                             className="rating-select"
                           >
                             <option value="5">5 - Excellent</option>
                             <option value="4">4 - Good</option>
                             <option value="3">3 - Average</option>
                             <option value="2">2 - Poor</option>
                             <option value="1">1 - Very Poor</option>
                           </select>
                           <div className="stars-preview">{renderStars(rating)}</div>
                        </div>
                    </div>
                    
                    <div className="form-group">
                        <label>Review Description:</label>
                        <textarea 
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Share your thoughts on the accessibility..."
                            required
                            rows="4"
                        />
                    </div>
                    
                    <button type="submit" className="submit-review-btn" disabled={isSubmitting}>
                        {isSubmitting ? 'Posting...' : 'Post Review'}
                    </button>
                </form>
            </div>
        )}

        {/* --- REVIEWS LIST --- */}
        {game.reviews && game.reviews.length > 0 ? (
          <div className="reviews-list">
            {[...game.reviews]
              .sort((a, b) => new Date(b.review_date) - new Date(a.review_date))
              .map((review) => (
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
      {/* Login in to leave a review */}
      {showLoginModal && (
        <div className="login-modal">
          <div className="login-modal-content">
            <h3>Log In Required</h3>
            <p>You must be logged in to leave a review.</p>
            <div className="login-modal-actions">
              <button 
                className="login-btn cancel-btn" 
                onClick={() => setShowLoginModal(false)}
              >
                Go Back
              </button>
              <button 
                className="login-btn confirm-btn" 
                onClick={() => navigate('/account')}
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
