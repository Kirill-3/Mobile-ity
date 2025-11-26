import "../styles/Forums.css";
import { useEffect, useState } from "react";

export default function Forums() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/forum/categories/")
      .then((res) => res.json())
      .then((data) => setCategories(data));
  }, []);

  // Map category slugs to emojis (you can customize)
  const categoryEmojis = {
    "accessibility-options": "♿️",
    "game-genres": "🎮",
    "individual-games": "🕹️",
    "random": "💬",
  };

  return (
    <div className="center-page">
      <h1 className="forums-title">Welcome to Forums!</h1>

      <p className="forums-description">
        Explore discussions about accessibility, game genres, individual games, and more. Click on the categories below to join the conversation and get chatting. Share your experiences, ask questions, and connect with fellow gamers! 
      </p>

      <div className="description-separator"></div>
      <h2 className="categories-title">Forum Categories</h2>

      <div className="categories-container">
        {categories.map((category) => (
          <div key={category.id} className="category-card">
            <h2>
              <span role="img" aria-label="category-icon">
                {categoryEmojis[category.slug] || "📌"}
              </span>
              {category.name}
            </h2>
            <p className="thread-count">{category.thread_count} Threads</p>
            <p className="description">{category.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
