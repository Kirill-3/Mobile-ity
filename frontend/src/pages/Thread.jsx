// src/pages/Thread.jsx
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import "../styles/Thread.css";

/**
 * Thread page component.
 * Displays a forum thread with its posts.
 * Allows logged-in users to add new posts.
 *
 * @component
 * @returns {JSX.Element} The thread page with posts and add-post functionality
 */
export default function Thread() {
  const { categorySlug, threadSlug } = useParams();

  const [thread, setThread] = useState(null);
  const [category, setCategory] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newPostContent, setNewPostContent] = useState("");
  const [showLoginRequired, setShowLoginRequired] = useState(false);

  // Retrieve user ID from localStorage
  const storedUser = localStorage.getItem("user");
  const parsedUser = storedUser ? JSON.parse(storedUser) : null;
  const userId = parsedUser?.user?.id;

  /**
   * Fetch thread details, category info, and posts from API.
   */
  useEffect(() => {
    setLoading(true);
    setError(null);

    // Fetch thread details
    fetch(`http://127.0.0.1:8000/api/forums/threads/${threadSlug}/`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch thread");
        return res.json();
      })
      .then((data) => {
        setThread(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });

    // Fetch category info
    fetch(`http://127.0.0.1:8000/api/forums/categories/${categorySlug}/`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch category");
        return res.json();
      })
      .then((data) => setCategory(data))
      .catch((err) => setError(err.message));

    // Fetch posts
    fetch(`http://127.0.0.1:8000/api/forums/threads/${threadSlug}/posts/`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch posts");
        return res.json();
      })
      .then((data) => setPosts(data))
      .catch((err) => setError(err.message));
  }, [categorySlug, threadSlug]);

  /**
   * Handle adding a new post to the thread.
   */
  const handleAddPost = () => {
    if (!userId) {
      setShowLoginRequired(true);
      return;
    }

    if (!newPostContent.trim()) {
      alert("Post cannot be empty");
      return;
    }

    fetch(`http://127.0.0.1:8000/api/forums/threads/${threadSlug}/posts/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: newPostContent,
        posted_by: userId,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to add post");
        return res.json();
      })
      .then((post) => {
        setPosts([...posts, post]);
        setNewPostContent("");
      })
      .catch((err) => alert(err.message));
  };

  // Render loading, error, or thread not found states
  if (loading) return <div className="center-page">Loading thread...</div>;
  if (error) return <div className="center-page">Error: {error}</div>;
  if (!thread) return <div className="center-page">Thread not found</div>;

  return (
    <>
      <div className="center-page">
        {/* Breadcrumb */}
        <p className="breadcrumb">
          <Link to="/forums">Categories</Link> &gt;{" "}
          <Link to={`/forums/${category?.slug}`}>{category?.name || "Loading..."}</Link> &gt;{" "}
          {thread.title}
        </p>

        {/* Thread header */}
        <h1 className="thread-title">{thread.title}</h1>
        {thread.description && <p className="thread-description">{thread.description}</p>}

        {/* Posts */}
        <div className="posts-container">
          {posts.length === 0 ? (
            <p>No posts yet. Be the first to post!</p>
          ) : (
            posts.map((post) => (
              <div key={post.id} className="post-card">
                <p className="post-meta">
                  <strong>{post.posted_by}</strong> - {new Date(post.created_at).toLocaleString()}
                </p>
                <p className="post-content">{post.content}</p>
              </div>
            ))
          )}
        </div>

        {/* Add post */}
        <div className="add-post-container">
          <textarea
            placeholder="Type your message here..."
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
          />
          <button onClick={handleAddPost}>Add Post</button>
        </div>
      </div>

      {/* Login-required modal */}
      {showLoginRequired && (
        <div className="modal-overlay">
          <div className="modal login-required-modal">
            <h2>Sign In Required</h2>
            <p>You must be signed in to add a post.</p>
            <div className="login-required-buttons">
              <Link to="/account">
                <button>Go to Sign In</button>
              </Link>
              <button onClick={() => setShowLoginRequired(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
