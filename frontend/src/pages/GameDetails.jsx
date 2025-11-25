import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { normalizeIconUrl } from '../utils/iconUtils';
import { normalizeTrailerUrl } from '../utils/trailerUtils';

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
      try {        const res = await fetch(`/api/games/${id}/`);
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

  if (loading) return <div>Loading game...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!game) return <div>No game found.</div>;

  return (
    <main className="game-details" style={{ padding: 20 }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: 12 }}>Back</button>

      <h1>{game.title}</h1>

      {game.icon_url && (
        <img src={game.icon_url} alt={game.title} style={{ maxWidth: 300, display: 'block', marginBottom: 12 }} />
      )}

      <p><strong>Developer:</strong> {game.developer || 'Unknown'}</p>
      <p><strong>Release date:</strong> {game.release_date || 'Unknown'}</p>
      <p><strong>Price:</strong> {game.price != null ? `£${game.price}` : 'Free'}</p>
      <p><strong>Age rating:</strong> {game.age_rating ?? 'N/A'}</p>
      <p><strong>Average rating:</strong> {game.general_rating ?? 'N/A'} ({game.review_count ?? 0} reviews)</p>

      <section style={{ marginTop: 16 }}>
        <h2>Description</h2>
        <p>{game.description}</p>
      </section>      {game.trailer_url && (
        <section style={{ marginTop: 16 }}>
          <h2>Trailer</h2>
          <iframe 
            width="560" 
            height="315" 
            src={game.trailer_url} 
            title={`${game.title} trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowFullScreen
            style={{ maxWidth: '100%' }}
          ></iframe>
        </section>
      )}

      {game.game_url && (
        <section style={{ marginTop: 16 }}>
          <h2>Play / Store</h2>
          <a href={game.game_url} target="_blank" rel="noreferrer">Open game page</a>
        </section>
      )}
    </main>
  );
}
