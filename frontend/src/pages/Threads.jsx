// src/pages/Threads.jsx
import "../styles/Threads.css";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";


export default function Threads() {
  const { categorySlug } = useParams(); // slug from URL
  const [category, setCategory] = useState(null); // category object from API
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    // Fetch category info from API
    fetch(`http://127.0.0.1:8000/api/forums/categories/${categorySlug}/`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch category");
        return res.json();
      })
      .then((data) => {
        setCategory(data);
      })
      .catch((err) => setError(err.message));

    // Fetch threads for category
    fetch(`http://127.0.0.1:8000/api/forums/${categorySlug}/threads/`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch threads");
        return res.json();
      })
      .then((data) => setThreads(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [categorySlug]);

  if (loading) return <div className="center-page">Loading...</div>;
  if (error) return <div className="center-page">Error: {error}</div>;
  if (!category) return <div className="center-page">Category not found</div>;

  // Capitalize first letter of each word for title (optional)
  const formatTitle = (title) =>
    title
      .split(" ")
      .map((word) => word[0]?.toUpperCase() + word.slice(1))
      .join(" ");

  return (
    <div className="center-page">
      {/* Category info */}
      <h1 className="threads-title">{formatTitle(category.name)}</h1>
      <p className="threads-description">{category.description}</p>

      <p className="breadcrumb">
        <Link to="/forums">Categories</Link> &gt; {formatTitle(category.name)}
    </p>

      {/* New thread button */}
      <div className="new-thread-container">
        <button className="new-thread-button">➕ New Thread</button>
      </div>

      {/* Threads list */}
      <div className="threads-container">
        {threads.length === 0 ? (
          <p>No threads yet. Be the first to create one!</p>
        ) : (
          threads.map((thread) => (
            <div key={thread.id} className="thread-card">
              <h2>{thread.title}</h2>
              <p className="thread-meta">
                Created by {thread.created_by} •{" "}
                {new Date(thread.created_at).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
