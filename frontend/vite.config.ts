import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// VITE_BASE lets the build work under a sub-path, e.g. /noteflow/ on GitHub Pages.
export default defineConfig({
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
  server: {
    port: 3000, // matches the backend's CORS allow-list (http://localhost:3000)
  },
  test: {
    environment: "jsdom",
    globals: true,
  },
});
