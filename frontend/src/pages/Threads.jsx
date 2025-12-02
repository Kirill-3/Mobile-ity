// src/pages/Threads.jsx
import "../styles/Threads.css";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

export default function Threads() {
  const { categorySlug } = useParams();
  const [threads, setThreads] = useState([]);
  const [category, setCategory] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [newThreadTitle, setNewThreadTitle] = useState("");
  const [newThreadDescription, setNewThreadDescription] = useState("");

  const [showLoginRequired, setShowLoginRequired] = useState(false);

  const stored = localStorage.getItem("user");
  const parsedUser = stored ? JSON.parse(stored) : null;
  const userId = parsedUser?.user?.id;


  useEffect(() => {
    setLoading(true);
    setError(null);

    // Fetch category info
    fetch(`http://127.0.0.1:8000/api/forums/categories/${categorySlug}/`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch category");
        return res.json();
      })
      .then((data) => setCategory(data))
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

  const handleSaveThread = () => {
    if (!newThreadTitle) return alert("Please enter a title");

    const slug = newThreadTitle.toLowerCase().replace(/\s+/g, "-");

    fetch(`http://127.0.0.1:8000/api/forums/${categorySlug}/threads/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newThreadTitle,
        slug,
        description: newThreadDescription, 
        created_by: userId
      }),
    })
      .then((res) => res.json())
      .then((thread) => {
        setThreads([thread, ...threads]);
        setShowModal(false);
        setNewThreadTitle("");
        setNewThreadDescription("");
      })
      .catch((err) => alert(err.message));
  };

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
        <button
          className="new-thread-button"
          aria-label="Create a new thread"
           onClick={() => {
            if (!userId) {
              setShowLoginRequired(true);
            return;
    }
    setShowModal(true);
  }}
        >
          ➕ New Thread
        </button>
      </div>
{/* Threads list */}
<div className="threads-container">
  {threads.length === 0 ? (
    <p>No threads yet. Be the first to create one!</p>
  ) : (
    threads.map((thread) => (
      <Link
        to={`/forums/${categorySlug}/${thread.slug}`}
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

        {thread.description && (
          <p className="thread-description">{thread.description}</p>
        )}

        <p className="thread-meta">
          <span role="img" aria-label="Creator">
            👤
          </span>{" "}
          {thread.created_by}
        </p>
        <p className="thread-meta">
          <span role="img" aria-label="Last updated">
            ⏱️
          </span>{" "}
          Last updated: {new Date(thread.last_post_at).toLocaleString()}
        </p>
      </Link>
    ))
  )}
</div>


      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Create New Thread</h2>
            <input
              type="text"
              placeholder="Thread title"
              value={newThreadTitle}
              onChange={(e) => setNewThreadTitle(e.target.value)}
            />
            <textarea
              placeholder="Thread Description"
              value={newThreadDescription}
              onChange={(e) => setNewThreadDescription(e.target.value)}
            />
            <div className="modal-buttons">
              <button onClick={handleSaveThread}>Save</button>
              <button
                onClick={() => {
                  setShowModal(false);
                  setNewThreadTitle("");
                  setNewThreadDescription("");
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showLoginRequired && (
        <div className="modal-overlay">
          <div className="modal login-required-modal">
            <h2>Sign In Required</h2>
            <p>You must be signed in to create a new thread.</p>

            <div className="login-required-buttons">
              <Link to="/account">
                <button>Go to Sign In</button>
              </Link>

              <button onClick={() => setShowLoginRequired(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
