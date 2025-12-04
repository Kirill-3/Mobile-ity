import "../styles/Forums.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

/**
 * Forums page component.
 * Fetches and displays a list of forum categories, showing name, description, and thread count.
 * Each category links to its respective thread list page.
 *
 * @component
 * @returns {JSX.Element} The forums homepage with category links
 */

export default function Forums() {
  const [categories, setCategories] = useState([]);

  /**
   * Fetches forum categories from the API on component mount.
   */
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/forums/categories/")
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error("Failed to fetch categories:", err));
  }, []);

  /**
   * Emoji mapping for forum categories.
   */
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
        Explore discussions about accessibility, game genres, individual games, and more. 
        Click on the categories below to join the conversation and get chatting. 
        Share your experiences, ask questions, and connect with fellow gamers!
      </p>

      <div className="description-separator"></div>

      <h2 className="categories-title">Forum Categories</h2>

      <div className="categories-container">
        {categories.length === 0 ? (
          <p className="no-categories">Loading categories...</p>
        ) : (
          categories.map((category) => (
            <Link
              to={`/forums/${category.slug}`}
              key={category.id}
              className="category-card"
            >
              <h2>
                <span role="img" aria-label="category-icon">
                  {categoryEmojis[category.slug] || "📌"}
                </span>{" "}
                {category.name}
              </h2>
              <p className="thread-count">{category.thread_count} Threads</p>
              <p className="description">{category.description}</p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
