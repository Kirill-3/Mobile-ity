// src/pages/Threads.jsx
import "../styles/Threads.css";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

export default function Threads() {
  const { categorySlug } = useParams(); // slug from URL
  const [threads, setThreads] = useState([]);
  const [category, setCategory] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Format slug to display nicely if needed
  

  useEffect(() => {
    setLoading(true);
    setError(null);

    // Fetch category info
    fetch(`http://127.0.0.1:8000/api/forums/categories/${categorySlug}/`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch category");
        return res.json();
      })
      .then((data) => {
        setCategory(data);
      })
      .catch((err) => setError(err.message));

    // Fetch threads
    fetch(`http://127.0.0.1:8000/api/forums/${categorySlug}/threads/`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch threads");
        return res.json();
      })
      .then((data) => {
        setThreads(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [categorySlug]);

  if (loading) return <div className="center-page">Loading threads...</div>;
  if (error) return <div className="center-page">Error: {error}</div>;

  return (
    <div className="center-page">
      {/* Category info */}
      <h1 className="threads-title">{category.name}</h1>
      <p className="threads-description">{category.description}</p>

      {/* Breadcrumb */}
      <p className="breadcrumb">
        <Link to="/forums">Categories</Link> &gt; {category.name}
      </p>

      {/* New thread button */}
      <div className="new-thread-container">
        <button className="new-thread-button" aria-label="Create a new thread">
          ➕ New Thread
        </button>
      </div>

      {/* Threads list */}
      <div className="threads-container">
        {threads.length === 0 ? (
          <p>No threads yet. Be the first to create one!</p>
        ) : (
          threads.map((thread) => (
            <div
              key={thread.id}
              className="thread-card"
              tabIndex="0"
              aria-label={`Thread titled ${thread.title}, created by ${thread.created_by}, last updated ${new Date(thread.last_post_at).toLocaleString()}`}
            >
              <h2>
                <span role="img" aria-label="Thread">
                  📝
                </span>{" "}
                {thread.title}
              </h2>
              <p className="thread-meta">
                <span role="img" aria-label="Creator">
                  👤
                </span>{" "}
                {thread.created_by} •{" "}
                {new Date(thread.created_at).toLocaleString()}
              </p>
              <p className="thread-meta">
                <span role="img" aria-label="Last updated">
                  ⏱️
                </span>{" "}
                Last updated: {new Date(thread.last_post_at).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
