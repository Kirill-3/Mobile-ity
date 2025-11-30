import { useState } from "react";
import "../styles/Account.css";

export default function Account() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" or "error"

  const triggerError = (msg) => {
    setMessageType("error");
    setMessage(msg);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("http://127.0.0.1:8000/api/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      const text = await response.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {}

      if (response.ok) {
        setMessageType("success");
        setMessage("Login successful!");
        localStorage.setItem("user", JSON.stringify(data));
        window.location.href = "/profile";

        setTimeout(() => {
          window.location.href = "/browse-games";
        }, 1000);
      } else {
        triggerError(data.error || "Incorrect email or password.");
      }
    } catch (err) {
      triggerError("Network error. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div
      className="center-page"
      style={{ flexDirection: "column", alignItems: "center" }}
    >
      {message && (
        <div
          className={`alert ${
            messageType === "success" ? "alert-success" : "alert-error"
          }`}
        >
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          minWidth: 250,
          maxWidth: 350,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          background: "#fff",
          padding: 24,
          borderRadius: 12,
          boxShadow: "0 2px 16px rgba(0,0,0,0.08)",
        }}
      >
        <h2 style={{ marginBottom: 10, textAlign: "center" }}>Sign In</h2>

        <label htmlFor="email" style={{ textAlign: "left", fontWeight: 500 }}>
          Email Address
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            padding: 10,
            borderRadius: 6,
            border: "1px solid #ccc",
            fontSize: 16,
            fontFamily: "Arial, sans-serif", // consistent font
          }}
        />

        <label htmlFor="password" style={{ textAlign: "left", fontWeight: 500 }}>
          Password
        </label>

        <div style={{ position: "relative" }}>
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              padding: "10px 40px 10px 10px",
              borderRadius: 6,
              border: "1px solid #ccc",
              fontSize: 16,
              fontFamily: "Arial, sans-serif",
              width: "100%",
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: "absolute",
              right: 10,
              top: "60%",
              transform: "translateY(-50%)", // perfectly centered
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#1976d2",
              fontWeight: 600,
            }}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: 16,
            padding: 12,
            borderRadius: 6,
            background: "#1976d2",
            color: "#fff",
            fontWeight: 600,
            fontSize: 16,
            border: "none",
            cursor: "pointer",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div style={{ marginTop: 16, textAlign: "center", fontSize: 15 }}>
          <span
            style={{
              color: "#d32f2f",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Forgot password?
          </span>
        </div>

        <div style={{ marginTop: 16, textAlign: "center", fontSize: 15 }}>
          Don't have an account?{" "}
          <span
            style={{
              color: "#1976d2",
              cursor: "pointer",
              textDecoration: "underline",
            }}
            onClick={() => (window.location.href = "/register")}
          >
            Register now!
          </span>
        </div>
      </form>
    </div>
  );
}
