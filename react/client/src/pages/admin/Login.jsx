import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api, getToken, setToken } from "../../api.js";
import { Logo } from "../../components/Icons.jsx";
import "../../styles/admin.css";

export default function Login() {
  const [f, setF] = useState({ email: "", password: "" });
  const [erreur, setErreur] = useState("");
  const nav = useNavigate();
  if (getToken()) return <Navigate to="/admin" replace />;
  async function go(e) {
    e.preventDefault(); setErreur("");
    try { const r = await api("/admin/login", { method: "POST", body: f }); setToken(r.token); nav("/admin"); }
    catch (err) { setErreur(err.message); }
  }
  return (
    <div className="adm-login">
      <form onSubmit={go} className="form">
        <Logo petit="Administration" />
        <label>Email<input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoFocus /></label>
        <label>Mot de passe<input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {erreur && <p className="erreur">{erreur}</p>}
        <button className="btn btn--noir" style={{ justifyContent: "center" }}>Se connecter</button>
      </form>
    </div>
  );
}
