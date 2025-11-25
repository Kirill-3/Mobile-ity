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
      )}

      {game.icon_url && (
        <img 
          src={game.icon_url} 
          alt={game.title} 
          className="game-cover"
        />
      )}

      <section className="game-section">
        <h2 className="section-title">Description</h2>
        <p className="game-description">{game.description}</p>
      </section>    

      <section className="game-meta">
        <p><strong>Developer:</strong> {game.developer || 'Unknown'}</p>
        <p><strong>Release date:</strong> {game.release_date || 'Unknown'}</p>
        <p><strong>Price:</strong> {game.price != null ? `£${game.price}` : 'Free'}</p>
        <p><strong>Age rating:</strong> {game.age_rating ?? 'N/A'}</p>
        <p><strong>Average rating:</strong> {game.general_rating ?? 'N/A'} ({game.review_count ?? 0} reviews)</p>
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

    </main>
  );
}
