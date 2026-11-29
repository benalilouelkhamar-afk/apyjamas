import { BrowserRouter } from "react-router-dom";
import { SettingsProvider } from "@/context/SettingsContext.jsx";
import { CartProvider } from "@/context/CartContext.jsx";
import { AuthProvider } from "@/context/AuthContext.jsx";

export default function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}
