import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Two entry pages: index.html (public site) and admin.html (club admins, not linked from the site).
// base "./" lets the build work on any host or sub-path.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: { rollupOptions: { input: { main: "index.html", admin: "admin.html" } } },
});
