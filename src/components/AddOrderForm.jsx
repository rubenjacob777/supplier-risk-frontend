import { useState } from "react";
import { apiFetch } from "../api";

const empty = { order_date: "", promised_date: "", delivered_date: "", quantity: "", amount: "" };

export default function AddOrderForm({ supplierId, onAdded }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(empty);
  const [error, setError] = useState("");

  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    const res = await apiFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify({ ...f, supplier_id: supplierId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not add order");
      return;
    }
    setF(empty);
    setOpen(false);
    onAdded();
  }

  if (!open) {
    return <button className="btn-primary add-btn" onClick={() => setOpen(true)}>+ Add order</button>;
  }

  return (
    <form className="form-panel" onSubmit={submit}>
      <h3>New order</h3>
      <div className="form-row">
        <label>Order date *<input type="date" value={f.order_date} onChange={set("order_date")} /></label>
        <label>Promised date *<input type="date" value={f.promised_date} onChange={set("promised_date")} /></label>
        <label>Delivered date<input type="date" value={f.delivered_date} onChange={set("delivered_date")} /></label>
      </div>
      <div className="form-row">
        <label>Quantity *<input type="number" min="1" value={f.quantity} onChange={set("quantity")} /></label>
        <label>Amount *<input type="number" min="0" step="0.01" value={f.amount} onChange={set("amount")} /></label>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="form-row">
        <button type="submit" className="btn-primary">Save</button>
        <button type="button" className="btn-cancel" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
