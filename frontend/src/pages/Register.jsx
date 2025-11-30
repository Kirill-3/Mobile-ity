import { useState } from "react";
import "../styles/Register.css";

export default function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" or "error"

  // Scroll + show error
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
              messageType === "success"
                ? "success-banner"
                : "error-banner"
            }
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="register-form">
          <h2>Register</h2>

          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label>Re-enter Password</label>
          <input
            type="password"
            value={rePassword}
            onChange={(e) => setRePassword(e.target.value)}
            required
          />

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
