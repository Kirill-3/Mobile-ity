// src/components/PopularGamesSlideshow.jsx
import React from 'react';
import { Slide } from 'react-slideshow-image';
import 'react-slideshow-image/dist/styles.css';
import './PopularGamesSlideshow.css'; // optional, for captions/styling

const PopularGamesSlideshow = ({ slides }) => {
  if (!slides || slides.length === 0) return null;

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
