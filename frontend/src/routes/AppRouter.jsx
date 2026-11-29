import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "@/layouts/MainLayout.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Loader from "@/components/ui/Loader.jsx";

import Home from "@/pages/shop/Home.jsx";
import Shop from "@/pages/shop/Shop.jsx";
import ProductDetail from "@/pages/shop/ProductDetail.jsx";
import Cart from "@/pages/shop/Cart.jsx";
import Checkout from "@/pages/shop/Checkout.jsx";
import OrderSuccess from "@/pages/shop/OrderSuccess.jsx";
import TrackOrder from "@/pages/shop/TrackOrder.jsx";
import RaqsSharqi from "@/pages/shop/RaqsSharqi.jsx";
import Showroom from "@/pages/shop/Showroom.jsx";
import Contact from "@/pages/shop/Contact.jsx";
import NotFound from "@/pages/shop/NotFound.jsx";

/* espace admin chargé à la demande */
const AdminLayout = lazy(() => import("@/layouts/AdminLayout.jsx"));
const Login = lazy(() => import("@/pages/admin/Login.jsx"));
const Dashboard = lazy(() => import("@/pages/admin/Dashboard.jsx"));
const Orders = lazy(() => import("@/pages/admin/Orders.jsx"));
const OrderDetail = lazy(() => import("@/pages/admin/OrderDetail.jsx"));
const Products = lazy(() => import("@/pages/admin/Products.jsx"));
const ProductForm = lazy(() => import("@/pages/admin/ProductForm.jsx"));
const Categories = lazy(() => import("@/pages/admin/Categories.jsx"));
const Coupons = lazy(() => import("@/pages/admin/Coupons.jsx"));
const Customers = lazy(() => import("@/pages/admin/Customers.jsx"));
const Settings = lazy(() => import("@/pages/admin/Settings.jsx"));

export default function AppRouter() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="boutique" element={<Shop />} />
          <Route path="produit/:slug" element={<ProductDetail />} />
          <Route path="raqs-sharqi" element={<RaqsSharqi />} />
          <Route path="showroom" element={<Showroom />} />
          <Route path="contact" element={<Contact />} />
          <Route path="panier" element={<Cart />} />
          <Route path="commande" element={<Checkout />} />
          <Route path="merci/:ref" element={<OrderSuccess />} />
          <Route path="suivi" element={<TrackOrder />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="admin/login" element={<Login />} />
        <Route path="admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="commandes" element={<Orders />} />
          <Route path="commandes/:id" element={<OrderDetail />} />
          <Route path="produits" element={<Products />} />
          <Route path="produits/:id" element={<ProductForm />} />
          <Route path="categories" element={<Categories />} />
          <Route path="coupons" element={<Coupons />} />
          <Route path="clientes" element={<Customers />} />
          <Route path="reglages" element={<Settings />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
