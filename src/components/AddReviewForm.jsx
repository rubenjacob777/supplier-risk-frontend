import { useState } from "react";
import { apiFetch } from "../api";

export default function AddReviewForm({ supplierId, onAdded }) {
  const [open, setOpen] = useState(false);
  const [quality, setQuality] = useState("");
  const [communication, setCommunication] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!quality || !communication) {
      setError("Please choose both scores.");
      return;
    }
    const res = await apiFetch("/api/reviews", {
      method: "POST",
      body: JSON.stringify({ supplier_id: supplierId, quality, communication, comment }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not save review");
      return;
    }
    setQuality(""); setCommunication(""); setComment("");
    setOpen(false);
    onAdded();
  }

  if (!open) {
    return <button className="btn-primary add-btn" onClick={() => setOpen(true)}>+ Add review</button>;
  }

  return (
    <form className="form-panel" onSubmit={submit}>
      <h3>New review</h3>
      <div className="form-row">
        <label>Material quality (1-10) *
          <select value={quality} onChange={(e) => setQuality(e.target.value)}>
            <option value="">Choose...</option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label>Communication & service (1-5) *
          <select value={communication} onChange={(e) => setCommunication(e.target.value)}>
            <option value="">Choose...</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
      <div className="form-row">
        <input
          placeholder="Comment (optional, max 500 characters)"
          maxLength={500}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>
      {error && <p className="error">{error}</p>}
      <div className="form-row">
        <button type="submit" className="btn-primary">Save review</button>
        <button type="button" className="btn-cancel" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
