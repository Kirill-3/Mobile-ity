import { useState, useEffect } from 'react';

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
