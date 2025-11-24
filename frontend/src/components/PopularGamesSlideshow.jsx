// src/components/PopularGamesSlideshow.jsx
import React from 'react';
import { useNavigate } from 'react-router';
import { Slide } from 'react-slideshow-image';
import 'react-slideshow-image/dist/styles.css';
import './PopularGamesSlideshow.css'; // optional, for captions/styling

const PopularGamesSlideshow = ({ slides }) => {
  if (!slides || slides.length === 0) return null;
  const navigate = useNavigate();

  return (
    <div className="slideshow-wrapper">
      <Slide easing="ease" duration={3000} transitionDuration={1000} arrows={true}>
        {slides.map((slide, index) => {
          const id = slide.id ?? (index + 1);
          return (
            <div
              key={index}
              className="each-slide"
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/games/${id}`)}
              onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/games/${id}`); }}
              style={{ cursor: 'pointer' }}
            >
              <img src={slide.url} alt={slide.caption} />
              {slide.caption && <span className="caption">{slide.caption}</span>}
            </div>
          );
        })}
      </Slide>
    </div>
  );
};

export default PopularGamesSlideshow;
