import "../styles/Threads.css";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

export default function Threads() {
  const { slug } = useParams(); // category slug from URL
  const [category, setCategory] = useState(null);
  const [threads, setThreads] = useState([]);

  useEffect(() => {
    // Fetch category details
    fetch(`http://127.0.0.1:8000/api/forums/categories/${slug}/`)
      .then(res => res.json())
      .then(data => setCategory(data));

    // Fetch threads for this category
    fetch(`http://127.0.0.1:8000/api/forums/${slug}/threads/`)
      .then(res => res.json())
      .then(data => setThreads(data));
  }, [slug]);

  if (!category) return <div className="center-page">Loading...</div>;

  return (
    <div className="center-page">
      {/* Category info */}
      <h1 className="threads-title">{category.name}</h1>
      <p className="threads-description">{category.description}</p>
      <div className="description-separator"></div>

      {/* Optional breadcrumb */}
      <p className="breadcrumb">Home &gt; {category.name}</p>

      {/* New thread button */}
      <div className="new-thread-container">
        <button className="new-thread-button">➕ New Thread</button>
      </div>

      {/* Thread list */}
      <div className="threads-container">
        {threads.map(thread => (
          <div key={thread.id} className="thread-card">
            <h2>{thread.title}</h2>
            <p className="thread-meta">
              Created by {thread.created_by} • {new Date(thread.created_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
