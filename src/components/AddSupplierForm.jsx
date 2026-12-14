import { useState } from "react";
import { apiFetch } from "../api";

export default function AddSupplierForm({ onAdded }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    const res = await apiFetch("/api/suppliers", {
      method: "POST",
      body: JSON.stringify({ name, category, location }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not add supplier");
      return;
    }
    setName(""); setCategory(""); setLocation("");
    setOpen(false);
    onAdded();
  }

  if (!open) {
    return <button className="btn-primary add-btn" onClick={() => setOpen(true)}>+ Add supplier</button>;
  }

  return (
    <form className="form-panel" onSubmit={submit}>
      <h3>New supplier</h3>
      <div className="form-row">
        <input placeholder="Name *" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
        <input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
      </div>
      {error && <p className="error">{error}</p>}
      <div className="form-row">
        <button type="submit" className="btn-primary">Save</button>
        <button type="button" className="btn-cancel" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
