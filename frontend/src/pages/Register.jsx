import { useState } from "react";
import "../styles/Register.css";

export default function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showRePassword, setShowRePassword] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const triggerError = (msg) => {
    setMessageType("error");
    setMessage(msg);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordRegex.test(password)) {
      triggerError(
        "Password must be 8+ characters and include upper/lower case, number, and symbol."
      );
      return;
    }

    if (password !== rePassword) {
      triggerError("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/api/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, username, password }),
      });

      const text = await response.text();
      let data = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      {/* Handle Response */}
      if (response.ok) {
        setMessageType("success");
        setMessage("Registration successful! Redirecting...");

        setTimeout(() => {
          window.location.href = "/account";
        }, 1000);
      } else {
        triggerError(data.error || "Registration failed.");
      }
    } catch (err) {
      triggerError("An error occurred: " + err.message);
    }
  };

  return (
    <div className="center-page">
      <div className="form-wrapper">
        {message && (
          <div
            className={
              messageType === "success" ? "success-banner" : "error-banner"
            }
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="register-form">
          <h2>Register</h2>

          {/* Email Input */}
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {/* Username Input */}
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          {/* Password Input */}
          <label htmlFor="password">Password</label>
          <div style={{ position: "relative" }}>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                padding: "10px 40px 10px 10px",
                width: "100%",
              }}
            />

            {/* Show/Hide Password Button */}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: 5,
                top: "36%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#000000",
                fontWeight: 600,
              }}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {/* Re-enter Password Input */}
          <label htmlFor="repassword">Re-enter Password</label>
          <div style={{ position: "relative" }}>
            <input
              id="repassword"
              type={showRePassword ? "text" : "password"}
              value={rePassword}
              onChange={(e) => setRePassword(e.target.value)}
              required
              style={{
                padding: "10px 40px 10px 10px",
                width: "100%",
              }}
            />

            {/* Show/Hide Re-enter Password Button */}
            <button
              type="button"
              onClick={() => setShowRePassword(!showRePassword)}
              style={{
                position: "absolute",
                right: 5,
                top: "36%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#000000",
                fontWeight: 600,
              }}
            >
              {showRePassword ? "Hide" : "Show"}
            </button>
          </div>

          {/* Submit Button */}
          <button type="submit">Create!</button>

          <div className="login-redirect">
            Already have an account?{" "}
            <span onClick={() => (window.location.href = "/account")}>
              Log in!
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
