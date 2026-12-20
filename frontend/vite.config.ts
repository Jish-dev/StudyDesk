import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tailwind()],
  server: {
    port: 5175,
    strictPort: true,
    proxy: { "/api": "http://localhost:5050" },
  },
  preview: { port: 5175, proxy: { "/api": "http://localhost:5050" } },
});
