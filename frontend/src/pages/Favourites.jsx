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
    const fetchFavourites = async () => {
      const storedData = localStorage.getItem("user");
      
      if (!storedData) {
        setError('Please log in to view favourites');
        setLoading(false);
        return;
      }
      
      const parsedUser = JSON.parse(storedData);
      const currentUserId = parsedUser.user.id;
      setUserId(currentUserId);
      setUser(parsedUser.user);

      try {
        const res = await fetch(`/api/favourites/user/${currentUserId}/`);
        if (!res.ok) throw new Error('Failed to fetch favourites');
        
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
        setError(e.message || 'Failed to load favourites');
      } finally {
        setLoading(false);
      }
    };

    fetchFavourites();
  }, []);
  const removeFavourite = async (gameId) => {
    if (!userId) {
      alert('Please log in to remove favourites');
      return;
    }

    try {
      const res = await fetch('/api/favourites/remove/', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, game_id: gameId })
      });

      if (res.ok) {
        setFavorites(prevFavorites => prevFavorites.filter(fav => fav.game_id !== gameId));
        setGames(prevGames => {
          const newGames = { ...prevGames };
          delete newGames[gameId];
          return newGames;
        });
        alert('Removed from favourites');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to remove favourite');
      }
    } catch (e) {
      alert('Error: ' + e.message);
    }
  };
  if (loading) return <div className="loading">Loading favourites...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  
  return (
    <main className="favourites-container">
      <p className="username">{user?.username}'s Favourites</p>
      
      {favorites.length === 0 ? (
        <div className="no-favourites">
          <p>You haven't added any games to your favourites yet.</p>
          <button onClick={() => navigate('/browse-games')} className="browse-button">
            Browse Games
          </button>
        </div>
      ) : (
        <div className="favourites-grid">
          {favorites.map((favourite) => {
            const game = games[favourite.game_id];
            if (!game) return null;
            
            return (
              <div key={favourite.id} className="favourite-card">
                {game.icon_url && (
                  <img 
                    src={game.icon_url} 
                    alt={game.title}
                    className="favourite-game-icon"
                  />
                )}
                <div className="favourite-content">
                  <h3 className="favourite-game-title">{game.title}</h3>
                  <p className="favourite-game-genre">{game.genre_name || 'Unknown'}</p>
                  {game.accessibility_rating && (
                    <p className="favourite-rating">
                      ⭐ {game.accessibility_rating}/5
                    </p>
                  )}
                  <div className="favourite-actions">
                    <button 
                      onClick={() => navigate(`/games/${game.id}`)}
                      className="view-button"
                    >
                      View Details
                    </button>
                    <button 
                      onClick={() => removeFavourite(game.id)}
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
