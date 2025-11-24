import { useState } from "react";

export default function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== rePassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/api/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          username,
          password,
        }),
      });

      const text = await response.text();
      let data = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      if (response.ok) {
        alert("Registration successful! Please log in.");
        window.location.href = "/account";
      } else {
        alert(`Registration failed: ${data.error || "Unknown error"}`);
      }
    } catch (err) {
      alert(`An error occurred: ${err.message}`);
    }
  };

  return (
    <div className="center-page" style={{ flexDirection: 'column', alignItems: 'center' }}>
      <form onSubmit={handleSubmit} style={{ minWidth: 360, maxWidth: 400, width: '100%', display: 'flex', flexDirection: 'column', gap: 8, background: '#fff', padding: 24, borderRadius: 12, boxShadow: '0 2px 16px rgba(0,0,0,0.08)' }}>
        <h2 style={{ marginBottom: 16, textAlign: 'center' }}>Register</h2>

        <label htmlFor="email" style={{ textAlign: 'left', fontWeight: 500 }}>Email Address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          style={{ padding: 10, borderRadius: 6, border: '1px solid #ccc', fontSize: 16 }}
        />

        <label htmlFor="username" style={{ textAlign: 'left', fontWeight: 500 }}>Username</label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
          style={{ padding: 10, borderRadius: 6, border: '1px solid #ccc', fontSize: 16 }}
        />

        <label htmlFor="password" style={{ textAlign: 'left', fontWeight: 500 }}>Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          style={{ padding: 10, borderRadius: 6, border: '1px solid #ccc', fontSize: 16 }}
        />

        <label htmlFor="rePassword" style={{ textAlign: 'left', fontWeight: 500 }}>Re-enter Password</label>
        <input
          id="rePassword"
          type="password"
          value={rePassword}
          onChange={e => setRePassword(e.target.value)}
          required
          style={{ padding: 10, borderRadius: 6, border: '1px solid #ccc', fontSize: 16 }}
        />

        <button
          type="submit"
          style={{
            marginTop: 16,
            padding: 12,
            borderRadius: 6,
            background: '#1976d2',
            color: '#fff',
            fontWeight: 600,
            fontSize: 16,
            border: 'none',
            cursor: 'pointer'
          }}
        >
          Create!
        </button>

        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 15 }}>
          Already have an account?{" "}
          <span
            style={{ color: '#1976d2', textDecoration: 'underline', fontWeight: 500, cursor: 'pointer' }}
            onClick={() => (window.location.href = "/account")}
          >
            Log in!
          </span>
        </div>
      </form>
    </div>
  );
}
