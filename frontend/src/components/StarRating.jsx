import React from 'react';

/**
 * StarRating component that displays a visual rating using star symbols.
 * Renders 5 stars total, with filled stars representing the rating value.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} props.rating - The rating value (0-5) to display
 * @returns {JSX.Element} A series of star symbols representing the rating
 */
const StarRating = ({ rating }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <span key={i} className={i <= rating ? "star filled" : "star"}>★</span>
    );
  }
  return <>{stars}</>;
};

export default StarRating;
