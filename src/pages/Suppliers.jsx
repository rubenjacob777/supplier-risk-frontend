import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api";
import RiskBadge from "../components/RiskBadge";
import StarRating from "../components/StarRating";
import AddSupplierForm from "../components/AddSupplierForm";

export default function Suppliers({ onLogout, onSelect }) {
  const [suppliers, setSuppliers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [risk, setRisk] = useState("All");
  const [sort, setSort] = useState("name");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    apiFetch("/api/suppliers")
      .then((res) => res.json())
      .then((data) => setSuppliers(Array.isArray(data) ? data : []))
      .catch(() => setError("Could not load suppliers. Is the backend running?"))
      .finally(() => setLoading(false));
  }, [refresh]);

  const categories = useMemo(
    () => ["All", ...new Set(suppliers.map((s) => s.category).filter(Boolean))],
    [suppliers]
  );
  const count = (level) => suppliers.filter((s) => s.risk_level === level).length;

  const rated = suppliers.filter((s) => s.rating);
  const average = rated.length
    ? (rated.reduce((sum, s) => sum + s.rating.score, 0) / rated.length).toFixed(1)
    : "–";

  const filtered = suppliers
    .filter(
      (s) =>
        (category === "All" || s.category === category) &&
        (risk === "All" || s.risk_level === risk) &&
        s.name.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      const av = a.rating ? a.rating.score : null;
      const bv = b.rating ? b.rating.score : null;
      if (av === null && bv === null) return 0;
      if (av === null) return 1;   // unrated suppliers always last
      if (bv === null) return -1;
      return sort === "best" ? bv - av : av - bv;
    });

  return (
    <div className="app">
      <header className="topbar">
        <div className="logo">◆ SupplierShield</div>
        <button className="btn-ghost" onClick={onLogout}>Log out</button>
      </header>

      <main className="content">
        <h1>Supplier overview</h1>
        <p className="muted">Click a supplier to see its rating breakdown and orders.</p>

        <section className="cards">
          <div className="card">
            <span className="card-label">Total suppliers</span>
            <span className="card-value">{suppliers.length}</span>
          </div>
          <div className="card">
            <span className="card-label">Average rating</span>
            <span className="card-value">{average}</span>
            <span className="card-note">out of 100, rated suppliers only</span>
          </div>
          <div className="card">
            <span className="card-label">High risk</span>
            <span className="card-value red">{count("High")}</span>
          </div>
          <div className="card">
            <span className="card-label">Low risk</span>
            <span className="card-value green">{count("Low")}</span>
          </div>
        </section>

        <AddSupplierForm onAdded={() => setRefresh((r) => r + 1)} />

        <section className="panel">
          <div className="toolbar">
            <input
              className="search"
              placeholder="Search suppliers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={risk} onChange={(e) => setRisk(e.target.value)}>
              {["All", "High", "Medium", "Low"].map((r) => <option key={r}>{r}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="name">Sort: Name</option>
              <option value="best">Sort: Best rated</option>
              <option value="worst">Sort: Worst rated</option>
            </select>
          </div>

          {loading && <p className="state">Loading suppliers...</p>}
          {error && <p className="state error">{error}</p>}

          {!loading && !error && (
            <table>
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Late orders</th>
                  <th>Rating</th>
                  <th>Quality</th>
                  <th>Service</th>
                  <th>Risk level</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="clickable" onClick={() => onSelect(s.id)}>
                    <td className="strong">{s.name}</td>
                    <td>{s.category}</td>
                    <td>{s.location}</td>
                    <td>{s.late_orders} of {s.delivered_orders}</td>
                    <td><StarRating rating={s.rating} /></td>
                    <td>{s.avg_quality !== null ? `${s.avg_quality} / 10` : "–"}</td>
                    <td>{s.avg_communication !== null ? `${s.avg_communication} / 5` : "–"}</td>
                    <td><RiskBadge level={s.risk_level} /></td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan="8" className="state">No suppliers match your filters.</td></tr>
                )}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}
