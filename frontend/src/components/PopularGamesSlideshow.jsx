import React, { useState, useEffect } from 'react';
import { Slide } from 'react-slideshow-image';
import axios from 'axios';
import 'react-slideshow-image/dist/styles.css';
import './PopularGamesSlideshow.css';

const PopularGamesSlideshow = () => {
  const [slides, setSlides] = useState([]);

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

useEffect(() => {
    // Use the dynamic variable for HTTPS
    axios.get(`${API_URL}/api/popular-games/`) 
      .then(res => {
       const slideData = res.data.map(game => ({
        // Ensure image URLs are also secure
        url: `${API_URL}${game.icon_url}`, 
        caption: game.title
       }));
        setSlides(slideData);
      })
      .catch(err => console.error(err));
  }, []);

  if (slides.length === 0) return <p>Loading popular games...</p>;

  return (
    <div className="slideshow-wrapper">
      <Slide easing="ease" duration={3000} transitionDuration={1000} arrows={true}>
        {slides.map((slide, index) => (
          <div key={index} className="each-slide">
            <img src={slide.url} alt={slide.caption} />
            {slide.caption && <span className="caption">{slide.caption}</span>}
          </div>
        ))}
      </Slide>
    </div>
  );
};

export default PopularGamesSlideshow;
