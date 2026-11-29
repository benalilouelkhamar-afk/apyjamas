import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { catalogService } from "@/services/catalogService.js";

const DEFAULTS = { shopName: "N&A", whatsapp: "212660700499", whatsappDisplay: "+212 660-700499", instagram: "https://www.instagram.com/n_apyjamas/", shippingFee: 0, freeShippingFrom: 0, announcement: "" };
const SettingsContext = createContext(DEFAULTS);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const reload = useCallback(() => catalogService.getSettings().then((s) => setSettings({ ...DEFAULTS, ...s })).catch(() => {}), []);
  useEffect(() => { reload(); }, [reload]);
  const value = useMemo(() => ({ ...settings, reload }), [settings, reload]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
