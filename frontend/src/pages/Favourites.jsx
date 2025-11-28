import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { normalizeIconUrl } from '../utils/iconUtils';
import '../styles/Favourites.css';

export default function Favourites() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [games, setGames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const fetchFavorites = async () => {
      const storedData = localStorage.getItem("user");
      
      if (!storedData) {
        setError('Please log in to view favorites');
        setLoading(false);
        return;
      }      const parsedUser = JSON.parse(storedData);
      const currentUserId = parsedUser.user.id;
      setUserId(currentUserId);
      setUser(parsedUser.user);

      try {
        const res = await fetch(`/api/favourites/user/${currentUserId}/`);
        if (!res.ok) throw new Error('Failed to fetch favorites');
        
        const data = await res.json();
        setFavorites(data.favorites || []);

        const gamePromises = data.favorites.map(fav =>
          fetch(`/api/games/${fav.game_id}/`).then(r => r.json())
        );
        
        const gamesData = await Promise.all(gamePromises);
        const gamesMap = {};
        gamesData.forEach(game => {
          game.icon_url = normalizeIconUrl(game.icon_url);
          gamesMap[game.id] = game;
        });
        
        setGames(gamesMap);
      } catch (e) {
        setError(e.message || 'Failed to load favorites');
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  const removeFavorite = async (gameId) => {
    try {
      const res = await fetch('/api/favourites/remove/', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, game_id: gameId })
      });

      if (res.ok) {
        setFavorites(favorites.filter(fav => fav.game_id !== gameId));
        alert('Removed from favorites');
      } else {
        alert('Failed to remove favorite');
      }
    } catch (e) {
      alert('Error: ' + e.message);
    }
  };

  if (loading) return <div className="loading">Loading favorites...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  return (
    <main className="favourites-container">
      <p className="username">{user?.username}'s Favourites</p>
      
      {favorites.length === 0 ? (
        <div className="no-favorites">
          <p>You haven't added any games to your favorites yet.</p>
          <button onClick={() => navigate('/')} className="browse-button">
            Browse Games
          </button>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map((favorite) => {
            const game = games[favorite.game_id];
            if (!game) return null;
            
            return (
              <div key={favorite.id} className="favorite-card">
                {game.icon_url && (
                  <img 
                    src={game.icon_url} 
                    alt={game.title}
                    className="favorite-game-icon"
                  />
                )}
                <div className="favorite-content">
                  <h3 className="favorite-game-title">{game.title}</h3>
                  <p className="favorite-game-genre">{game.genre_name || 'Unknown'}</p>
                  {game.accessibility_rating && (
                    <p className="favorite-rating">
                      ⭐ {game.accessibility_rating}/5
                    </p>
                  )}
                  <div className="favorite-actions">
                    <button 
                      onClick={() => navigate(`/game/${game.id}`)}
                      className="view-button"
                    >
                      View Details
                    </button>
                    <button 
                      onClick={() => removeFavorite(game.id)}
                      className="remove-button"
                    >
                      ❌ Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
