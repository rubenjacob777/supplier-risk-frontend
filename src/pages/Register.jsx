import { useState } from "react";
import { API_URL, saveSession } from "../api";

export default function Register({ onRegistered, onSwitch }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please fill in your email and password.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError("Password must contain at least one letter and one number.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, invite_code: code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      saveSession(data.token, data.user);
      onRegistered();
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
        <h2>Create your account.</h2>
        <p>Join your team to track supplier ratings, delivery performance and risk in one place.</p>
      </div>

      <div className="login-form-wrap">
        <form className="login-card" onSubmit={handleSubmit}>
          <h1>Create account</h1>
          <p className="muted">It only takes a minute</p>

          <label>Email</label>
          <input type="email" placeholder="you@company.com" value={email}
                 onChange={(e) => setEmail(e.target.value)} />

          <label>Password</label>
          <input type="password" placeholder="At least 8 characters, with a number" value={password}
                 onChange={(e) => setPassword(e.target.value)} />

          <label>Confirm password</label>
          <input type="password" placeholder="Repeat your password" value={confirm}
                 onChange={(e) => setConfirm(e.target.value)} />

          <label>Team invite code</label>
          <input type="text" placeholder="Ask your team lead" value={code}
                 onChange={(e) => setCode(e.target.value)} />

          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>

          <p className="switch">
            Already have an account?{" "}
            <button type="button" className="link" onClick={onSwitch}>Log in</button>
          </p>
        </form>
      </div>
    </div>
  );
}
