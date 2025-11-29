import { useState, useEffect } from 'react';

export const useFavourite = (userId, gameId) => {
  const [isFavourited, setIsFavourited] = useState(false);
  const [favouriteLoading, setFavouriteLoading] = useState(false);
  useEffect(() => {
    if (!userId || !gameId) return;
    
    const checkFavourite = async () => {      try {
        const res = await fetch(`/api/favourites/check/?user_id=${userId}&game_id=${gameId}`);
        if (res.ok) {
          const data = await res.json();
          setIsFavourited(data.is_favourited || data.is_favorited);
        }
      } catch (e) {
      }
    };

    checkFavourite();
  }, [userId, gameId]);

  const toggleFavourite = async () => {
    if (!userId) {
      return;
    }

    setFavouriteLoading(true);
    try {
      if (isFavourited) {
        const res = await fetch('/api/favourites/remove/', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: userId, game_id: gameId })
        });

        if (res.ok) {
          setIsFavourited(false);
        }
      } else {
        const res = await fetch('/api/favourites/add/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: userId, game_id: gameId })
        });        if (res.ok) {
          setIsFavourited(true);
        }
      }
    } catch (e) {
    } finally {
      setFavouriteLoading(false);
    }
  };

  return { isFavourited, favouriteLoading, toggleFavourite };
};
