import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { normalizeIconUrl } from '../utils/iconUtils';
import '../styles/Favourites.css';

export default function Favourites() {
  const navigate = useNavigate();  
  const [user, setUser] = useState(null);
  const [favourites, setFavourites] = useState([]);
  const [games, setGames] = useState({});
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const fetchFavourites = async () => {const storedData = localStorage.getItem("user");
      
      if (!storedData) {
        setLoading(false);
        return;
      }
      
      const parsedUser = JSON.parse(storedData);
      const currentUserId = parsedUser.user.id;
      setUserId(currentUserId);
      setUser(parsedUser.user);      try {
        const res = await fetch(`/api/favourites/user/${currentUserId}/`);
                
        const data = await res.json();
        console.log('Fetched favourites data:', data);
        setFavourites(data.favourites || data.favorites || []);

        const favouritesList = data.favourites || data.favorites || [];
        console.log('Favourites list:', favouritesList);
        const gamePromises = favouritesList.map(fav =>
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
      } finally {
        setLoading(false);
      }
    };

    fetchFavourites();
  }, []);  const removeFavourite = async (gameId) => {
    if (!userId) {
      return;
    }

    try {
      console.log('Removing favourite:', { userId, gameId });
      const res = await fetch('/api/favourites/remove/', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, game_id: gameId })
      });
      
      console.log('Remove response status:', res.status);

      if (res.ok) {
        const responseData = await res.json();
        console.log('Remove response data:', responseData);
        
        setFavourites(prevFavourites => {
          const updated = prevFavourites.filter(fav => fav.game_id !== gameId);
          console.log('Updated favourites after removal:', updated);
          return updated;
        });
        setGames(prevGames => {
          const newGames = { ...prevGames };
          delete newGames[gameId];
          return newGames;
        });
      } else {
        const errorData = await res.json();
        console.error('Failed to remove favourite:', errorData);
      }
    } catch (e) {
      console.error('Error removing favourite:', e);
    }
  };
  if (loading) return <div className="loading">Loading favourites...</div>;
    return (
    <main className="favourites-container">
      <p className="username">{user?.username}'s Favourites</p>
      
      {favourites.length === 0 ? (
        <div className="no-favourites">
          <p>You haven't added any games to your favourites yet.</p>
          <button onClick={() => navigate('/browse-games')} className="browse-button">
            Browse Games
          </button>
        </div>
      ) : (
        <div className="favourites-grid">
          {favourites.map((favourite) => {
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
