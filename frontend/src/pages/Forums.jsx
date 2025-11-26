import "../styles/Forums.css";
import { useEffect, useState } from "react";

export default function Forums() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/forum/categories/")
      .then((res) => res.json())
      .then((data) => setCategories(data));
  }, []);

  return (
    <div className="center-page">
      <h1 className="forums-title">Forum Categories</h1>
      <div className="categories-container">
        {categories.map((category) => (
          <div key={category.id} className="category-card">
            <h2>{category.name}</h2>
            <p className="thread-count">{category.thread_count} Threads</p>
            <p className="description">{category.description}</p>

          </div>
        ))}
      </div>
    </div>
  );
}
