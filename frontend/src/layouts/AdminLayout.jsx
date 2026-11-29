import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import AdminSidebar from "@/components/admin/AdminSidebar.jsx";
import { useAuth } from "@/context/AuthContext.jsx";
import { adminService } from "@/services/adminService.js";
import "@/styles/admin.css";

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const [pending, setPending] = useState(0);
  const { pathname } = useLocation();
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === pathname;
  const navigate = useNavigate();

  useEffect(() => {
    adminService.stats().then((s) => setPending(s.pending)).catch(() => {});
  }, [pathname]);

  return (
    <div className="adm">
      <AdminSidebar open={open} pending={pending} email={admin?.email} onLogout={() => { logout(); navigate("/admin/login"); }} />
      <div className="adm__main">
        <button className="adm__burger" onClick={() => setOpenAt(open ? null : pathname)}>☰ Menu</button>
        <Outlet />
      </div>
    </div>
  );
}
