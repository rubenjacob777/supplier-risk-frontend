import { useState } from "react";
import { API_URL, saveSession } from "../api";

export default function Login({ onLogin, onSwitch }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        return;
      }
      saveSession(data.token, data.user);
      onLogin();
    } catch {
      setError("Cannot reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-brand">
        <div className="logo">◆ SupplierShield</div>
        <h2>Know which suppliers put your supply chain at risk.</h2>
        <p>Track delivery performance, spot late shippers early, and compare suppliers in one place.</p>
      </div>

      <div className="login-form-wrap">
        <form className="login-card" onSubmit={handleSubmit}>
          <h1>Welcome back</h1>
          <p className="muted">Sign in to your dashboard</p>

          <label>Email</label>
          <input type="email" placeholder="you@company.com" value={email}
                 onChange={(e) => setEmail(e.target.value)} />

          <label>Password</label>
          <input type="password" placeholder="••••••••" value={password}
                 onChange={(e) => setPassword(e.target.value)} />

          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Signing in..." : "Log in"}
          </button>

          <p className="switch">
            New here?{" "}
            <button type="button" className="link" onClick={onSwitch}>Create an account</button>
          </p>
        </form>
      </div>
    </div>
  );
}
