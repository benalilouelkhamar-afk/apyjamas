import { Outlet } from "react-router-dom";
import AnnouncementBar from "@/components/layout/AnnouncementBar.jsx";
import Header from "@/components/layout/Header.jsx";
import Footer from "@/components/layout/Footer.jsx";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat.jsx";
import Toast from "@/components/ui/Toast.jsx";
import { useCart } from "@/context/CartContext.jsx";
import { useScrollToTop } from "@/hooks/useScrollToTop.js";

export default function MainLayout() {
  const { toast } = useCart();
  useScrollToTop();
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main><Outlet /></main>
      <Footer />
      <WhatsAppFloat />
      <Toast message={toast} />
    </>
  );
}
