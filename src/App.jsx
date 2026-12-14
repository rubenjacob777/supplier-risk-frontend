import { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Suppliers from "./pages/Suppliers";
import SupplierDetail from "./pages/SupplierDetail";
import { getToken, clearSession } from "./api";
import "./App.css";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState("login"); // "login" or "register"

  function logout() {
    clearSession();
    setLoggedIn(false);
    setSelectedId(null);
    setView("login");
  }

  if (!loggedIn) {
    return view === "register" ? (
      <Register onRegistered={() => setLoggedIn(true)} onSwitch={() => setView("login")} />
    ) : (
      <Login onLogin={() => setLoggedIn(true)} onSwitch={() => setView("register")} />
    );
  }

  if (selectedId !== null) {
    return (
      <SupplierDetail
        id={selectedId}
        onBack={() => setSelectedId(null)}
        onLogout={logout}
      />
    );
  }

  return <Suppliers onSelect={setSelectedId} onLogout={logout} />;
}
