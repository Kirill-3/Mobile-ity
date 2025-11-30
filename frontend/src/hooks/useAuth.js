import { useState, useEffect } from 'react';

/**
 * Custom hook to manage user authentication state.
 * Retrieves the current user's ID from localStorage and provides it to components.
 * 
 * @returns {Object} Object containing authentication state
 * @returns {number|null} returns.userId - The ID of the currently authenticated user, or null if not logged in
 */
export const useAuth = () => {
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const storedData = localStorage.getItem("user");
    if (storedData) {
      const parsedUser = JSON.parse(storedData);
      setUserId(parsedUser.user.id);
    }
  }, []);

  return { userId };
};
