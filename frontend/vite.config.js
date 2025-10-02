import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import basicSsl from "@vitejs/plugin-basic-ssl";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), basicSsl()],
  server: {
    host: "0.0.0.0", // Allow external connections (for mobile testing)
    port: 3000,
    https: true, // Enable HTTPS for camera access on mobile
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});
