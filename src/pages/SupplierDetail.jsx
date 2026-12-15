import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import RiskBadge from "../components/RiskBadge";
import StarRating from "../components/StarRating";
import AddOrderForm from "../components/AddOrderForm";
import AddReviewForm from "../components/AddReviewForm";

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

  const r = supplier ? supplier.rating : null;
  const reload = () => setRefresh((x) => x + 1);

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

            <section className="panel rating-panel">
              <h3 className="panel-title">Supplier rating</h3>
              {!r ? (
                <p className="muted">
                  Not rated yet. Add a delivered order or a review to create a rating.
                </p>
              ) : (
                <div className="rating-body">
                  <div className="rating-big">
                    <span className={`grade-large grade-${r.grade}`}>{r.grade}</span>
                    <div>
                      <div className="score">{r.score}<span> / 100</span></div>
                      <StarRating rating={r} />
                    </div>
                  </div>

                  <div className="breakdown">
                    {(r.components || []).map((c) => (
                      <div key={c.key}>
                        <div className="bar-row">
                          <span>{c.label} ({c.detail})</span>
                          <span>{c.available ? `${c.points} / ${c.max_points}` : "No data"}</span>
                        </div>
                        <div className="bar">
                          <div style={{ width: c.available && c.max_points ? `${(c.points / c.max_points) * 100}%` : "0%" }} />
                        </div>
                      </div>
                    ))}

                    {!r.complete && (
                      <p className="note">
                        Some parts have no data yet, so the score uses only the parts that do.
                        Add orders or reviews to complete it.
                      </p>
                    )}
                    {r.limited_data && (
                      <p className="note">
                        Limited data: based on {supplier.delivered_orders} delivered
                        order{supplier.delivered_orders === 1 ? "" : "s"} and {supplier.review_count} review
                        {supplier.review_count === 1 ? "" : "s"}, so this rating may change a lot.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </section>

            <section className="cards three">
              <div className="card">
                <span className="card-label">Late orders</span>
                <span className="card-value red">{supplier.late_orders} of {supplier.delivered_orders}</span>
              </div>
              <div className="card">
                <span className="card-label">Material quality</span>
                <span className="card-value">
                  {supplier.avg_quality !== null ? `${supplier.avg_quality} / 10` : "–"}
                </span>
              </div>
              <div className="card">
                <span className="card-label">Communication & service</span>
                <span className="card-value">
                  {supplier.avg_communication !== null ? `${supplier.avg_communication} / 5` : "–"}
                </span>
              </div>
            </section>

            <AddReviewForm supplierId={id} onAdded={reload} />

            <section className="panel reviews-panel">
              <h3 className="panel-title">Reviews ({supplier.review_count})</h3>
              {(supplier.reviews || []).length === 0 && <p className="muted">No reviews yet.</p>}
              {(supplier.reviews || []).map((v) => (
                <div className="review" key={v.id}>
                  <div className="review-head">
                    <span><strong>Quality {v.quality}/10</strong> · <strong>Service {v.communication}/5</strong></span>
                    <span className="muted">{v.reviewer} · {v.date}</span>
                  </div>
                  {v.comment && <p className="review-text">{v.comment}</p>}
                </div>
              ))}
            </section>

            <AddOrderForm supplierId={id} onAdded={reload} />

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
                  {(supplier.orders || []).map((o) => (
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
                  {(supplier.orders || []).length === 0 && (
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
