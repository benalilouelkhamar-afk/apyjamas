import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService } from "@/services/authService.js";
import { tokenStorage } from "@/services/tokenStorage.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [ready, setReady] = useState(!tokenStorage.get());

  useEffect(() => {
    if (!tokenStorage.get()) return;
    authService.me().then(setAdmin).catch(() => tokenStorage.clear()).finally(() => setReady(true));
  }, []);
  useEffect(() => {
    const out = () => setAdmin(null);
    window.addEventListener("na:logout", out);
    return () => window.removeEventListener("na:logout", out);
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, admin } = await authService.login(email, password);
    tokenStorage.set(token);
    setAdmin(admin);
  }, []);
  const logout = useCallback(() => { tokenStorage.clear(); setAdmin(null); }, []);

  return <AuthContext.Provider value={{ admin, ready, isAuthenticated: !!admin, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
