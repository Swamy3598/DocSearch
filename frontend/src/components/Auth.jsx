import React, { useState } from "react";
import api from "../api";

export default function Auth({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.post("/auth/login", { email, password });
      onLogin({ username: res.data.username, email });
    } catch (err) {
      setError(err?.response?.data?.error || err.message);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/auth/signup", { username, email, password });
      setTab("login");
      setError("✅ Signup successful. Please log in.");
    } catch (err) {
      setError(err?.response?.data?.error || err.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Sign in to your account</p>

        <div className="auth-tabs">
          <button className={tab === 'login' ? 'tab-active' : 'tab-inactive'} onClick={() => setTab('login')}>
            Login
          </button>
          <button className={tab === 'signup' ? 'tab-active' : 'tab-inactive'} onClick={() => setTab('signup')}>
            Sign up
          </button>
        </div>

        {tab === 'login' ? (
          <form className="auth-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button className="btn-auth" type="submit">Sign In</button>
            {error && <div className="auth-error">{error}</div>}
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleSignup}>
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Your name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button className="btn-auth" type="submit">Create Account</button>
            {error && <div className="auth-error">{error}</div>}
          </form>
        )}

        {tab === 'login' && (
          <p className="auth-footer">
            Don't have an account? <button className="link-btn" onClick={() => setTab('signup')}>Sign up</button>
          </p>
        )}
      </div>
    </div>
  );
}
