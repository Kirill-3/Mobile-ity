import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Forums.css"; // updated import

export default function Forums() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/forum/categories/") // backend endpoint
      .then((res) => setCategories(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="forums-page">
      <h1 className="page-title">Forum Categories</h1>
      <ul className="category-list">
        {categories.map((category) => (
          <li key={category.id} className="category-card">
            <h2>{category.name}</h2>
            <p>{category.thread_count} threads</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
