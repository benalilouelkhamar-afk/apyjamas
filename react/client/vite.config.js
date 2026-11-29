import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const api = process.env.API_URL || "http://localhost:4000";
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [react()],
  server: { port: 5173, proxy: { "/api": api, "/uploads": api } },
  build: { outDir: "dist", emptyOutDir: true }
});
