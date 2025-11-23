import { useState } from 'react';

export default function Account() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Add sign-in logic here
    alert(`Email: ${email}\nPassword: ${password}`);
  };

  return (
    <div className="center-page" style={{ flexDirection: 'column', alignItems: 'center' }}>
      <form onSubmit={handleSubmit} style={{ minWidth: 250, maxWidth: 350, width: '100%', display: 'flex', flexDirection: 'column', gap: 10, background: '#fff', padding: 24, borderRadius: 12, boxShadow: '0 2px 16px rgba(0,0,0,0.08)' }}>
        <h2 style={{ marginBottom: 10, textAlign: 'center' }}>Sign In</h2>
        <label htmlFor="email" style={{ textAlign: 'left', fontWeight: 500 }}>Email Address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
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
        <button type="submit" style={{ marginTop: 16, padding: 12, borderRadius: 6, background: '#1976d2', color: '#fff', fontWeight: 600, fontSize: 16, border: 'none', cursor: 'pointer' }}>
          Sign In
        </button>
        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 15 }}>
          Don't have an account? <span style={{ color: '#1976d2', cursor: 'pointer', textDecoration: 'underline' }}
           onClick={() => window.location.href = '/register'}>Register now!</span>
        </div>
      </form>
    </div>
  );
}
