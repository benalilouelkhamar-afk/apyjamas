import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import AdminSidebar from "@/components/admin/AdminSidebar.jsx";
import { useAuth } from "@/context/AuthContext.jsx";
import { useSettings } from "@/context/SettingsContext.jsx";
import { adminService } from "@/services/adminService.js";
import "@/styles/admin.css";

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const [pending, setPending] = useState(0);
  const { pathname } = useLocation();
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === pathname;
  const navigate = useNavigate();
  const { source, wooAdminUrl } = useSettings();

  useEffect(() => {
    adminService.stats().then((s) => setPending(s.pending)).catch(() => {});
  }, [pathname]);

  return (
    <div className="adm">
      <AdminSidebar open={open} pending={pending} email={admin?.email} onLogout={() => { logout(); navigate("/admin/login"); }} />
      <div className="adm__main">
        <button className="adm__burger" onClick={() => setOpenAt(open ? null : pathname)}>☰ Menu</button>
        {source === "woocommerce" ? (
          <div className="carte-adm">
            <h2>La boutique est gérée dans WooCommerce</h2>
            <p>Les produits, le stock, les commandes, les clientes et les codes promo viennent de WordPress. Gérez-les directement dans WooCommerce : tout ce que vous y changez apparaît sur le site.</p>
            <p style={{ marginTop: "1rem" }}><a className="btn btn--noir" href={wooAdminUrl} target="_blank" rel="noopener noreferrer">Ouvrir les commandes WooCommerce ↗</a></p>
          </div>
        ) : <Outlet />}
      </div>
    </div>
  );
}
