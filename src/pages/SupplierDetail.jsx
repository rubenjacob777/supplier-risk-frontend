import { apiFetch } from "../api";
import AddOrderForm from "../components/AddOrderForm";
import { useEffect, useState } from "react";
import RiskBadge from "../components/RiskBadge";

const API_URL = "http://localhost:5001";

export default function SupplierDetail({ id, onBack, onLogout }) {
  const [supplier, setSupplier] = useState(null);
  const [error, setError] = useState(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    apiFetch(`/api/suppliers/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then((data) => setSupplier(data))
      .catch(() => setError("Could not load this supplier."));
  }, [id, refresh]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="logo">◆ SupplierShield</div>
        <button className="btn-ghost" onClick={onLogout}>Log out</button>
      </header>

      <main className="content">
        <button className="back" onClick={onBack}>← Back to suppliers</button>

        {error && <p className="state error">{error}</p>}
        {!supplier && !error && <p className="state">Loading...</p>}

        {supplier && (
          <>
            <div className="detail-head">
              <div>
                <h1>{supplier.name}</h1>
                <p className="muted">{supplier.category} · {supplier.location}</p>
              </div>
              <RiskBadge level={supplier.risk_level} />
            </div>

            <section className="cards three">
              <div className="card">
                <span className="card-label">Total orders</span>
                <span className="card-value">{supplier.total_orders}</span>
              </div>
              <div className="card">
                <span className="card-label">Late orders</span>
                <span className="card-value red">{supplier.late_orders}</span>
              </div>
              <div className="card">
                <span className="card-label">On-time rate</span>
                <span className="card-value green">
                  {supplier.total_orders
                    ? Math.round(((supplier.total_orders - supplier.late_orders) / supplier.total_orders) * 100) + "%"
                    : "–"}
                </span>
              </div>
            </section>

            <AddOrderForm supplierId={id} onAdded={() => setRefresh((r) => r + 1)} />

            <section className="panel">
              <h3 className="panel-title">Order history</h3>
              <table>
                <thead>
                  <tr>
                    <th>Order date</th>
                    <th>Promised</th>
                    <th>Delivered</th>
                    <th>Quantity</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {supplier.orders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.order_date}</td>
                      <td>{o.promised_date}</td>
                      <td>{o.delivered_date || "Pending"}</td>
                      <td>{o.quantity}</td>
                      <td>{o.amount !== null ? o.amount.toLocaleString() : "–"}</td>
                      <td>
                        {o.days_late === null ? "In transit"
                          : o.days_late > 0 ? <span className="late">{o.days_late} days late</span>
                          : <span className="ontime">On time</span>}
                      </td>
                    </tr>
                  ))}
                  {supplier.orders.length === 0 && (
                    <tr><td colSpan="6" className="state">No orders yet.</td></tr>
                  )}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
