import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./styles/site.css";
import "./styles/extra.css";
import { CartProvider, SettingsProvider } from "./store.jsx";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import Product from "./pages/Product.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Merci from "./pages/Merci.jsx";
import Track from "./pages/Track.jsx";
import Raqs from "./pages/Raqs.jsx";
import Showroom from "./pages/Showroom.jsx";
import Contact from "./pages/Contact.jsx";
import NotFound from "./pages/NotFound.jsx";

/* l'admin est chargé à part (code séparé) */
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout.jsx"));
const Login = lazy(() => import("./pages/admin/Login.jsx"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard.jsx"));
const Orders = lazy(() => import("./pages/admin/Orders.jsx"));
const OrderDetail = lazy(() => import("./pages/admin/OrderDetail.jsx"));
const Products = lazy(() => import("./pages/admin/Products.jsx"));
const ProductForm = lazy(() => import("./pages/admin/ProductForm.jsx"));
const Categories = lazy(() => import("./pages/admin/Categories.jsx"));
const Coupons = lazy(() => import("./pages/admin/Coupons.jsx"));
const Customers = lazy(() => import("./pages/admin/Customers.jsx"));
const Settings = lazy(() => import("./pages/admin/Settings.jsx"));

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <SettingsProvider><CartProvider>
        <Suspense fallback={null}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="boutique" element={<Shop />} />
              <Route path="produit/:slug" element={<Product />} />
              <Route path="raqs-sharqi" element={<Raqs />} />
              <Route path="showroom" element={<Showroom />} />
              <Route path="contact" element={<Contact />} />
              <Route path="panier" element={<Cart />} />
              <Route path="commande" element={<Checkout />} />
              <Route path="merci/:ref" element={<Merci />} />
              <Route path="suivi" element={<Track />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="admin/login" element={<Login />} />
            <Route path="admin" element={<AdminLayout />}>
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
      </CartProvider></SettingsProvider>
    </BrowserRouter>
  </StrictMode>
);
