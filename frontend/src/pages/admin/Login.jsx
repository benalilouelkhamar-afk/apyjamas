import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import Logo from "@/components/ui/Logo.jsx";
import ErrorMessage from "@/components/ui/ErrorMessage.jsx";
import { useAuth } from "@/context/AuthContext.jsx";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import "@/styles/admin.css";

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  const from = useLocation().state?.from || "/admin";
  useDocumentTitle("Connexion admin");
  if (isAuthenticated) return <Navigate to={from} replace />;

  async function submit(e) {
    e.preventDefault(); setError(""); setSending(true);
    try { await login(form.email, form.password); navigate(from, { replace: true }); }
    catch (err) { setError(err.message); setSending(false); }
  }
  return (
    <div className="adm-login">
      <form onSubmit={submit} className="form">
        <Logo subtitle="Administration" />
        <label>Email<input type="email" required autoFocus value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Mot de passe<input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <ErrorMessage>{error}</ErrorMessage>
        <button className="btn btn--noir btn--plein" disabled={sending}>{sending ? "…" : "Se connecter"}</button>
      </form>
    </div>
  );
}
