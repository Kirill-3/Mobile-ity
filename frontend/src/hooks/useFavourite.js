import { useState, useEffect } from 'react';

/**
 * Custom hook to manage favourite status for a game.
 * Checks if a game is favourited and provides functionality to toggle favourite status.
 * 
 * @param {number|null} userId - The ID of the current user
 * @param {number|string} gameId - The ID of the game to check/toggle favourite status for
 * @returns {Object} Object containing favourite state and toggle function
 * @returns {boolean} returns.isFavourited - Whether the game is currently favourited
 * @returns {boolean} returns.favouriteLoading - Whether a favourite operation is in progress
 * @returns {Function} returns.toggleFavourite - Function to add or remove the game from favourites
 */
export const useFavourite = (userId, gameId) => {
  const [isFavourited, setIsFavourited] = useState(false);
  const [favouriteLoading, setFavouriteLoading] = useState(false);
  
  useEffect(() => {
    if (!userId || !gameId) return;
    
    /**
     * Checks if the game is in the user's favourites list.
     * 
     * @async
     * @function checkFavourite
     */
    const checkFavourite = async () => {try {
        const res = await fetch(`/api/favourites/check/?user_id=${userId}&game_id=${gameId}`);
        if (res.ok) {
          const data = await res.json();
          setIsFavourited(data.is_favourited || data.is_favorited);
        }
      } catch (e) {
      }
    };    checkFavourite();
  }, [userId, gameId]);

  /**
   * Toggles the favourite status of the game.
   * If the game is favourited, it will be removed from favourites.
   * If the game is not favourited, it will be added to favourites.
   * 
   * @async
   * @function toggleFavourite
   */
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
