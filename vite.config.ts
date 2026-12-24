import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vitest/config";

const root = import.meta.dirname;

export default defineConfig({
  root: path.join(root, "client"),
  // Relative addresses work both at a domain root and at /TrumpWatch/.
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.join(root, "client", "src"),
      "@shared": path.join(root, "shared"),
    },
  },
  build: { outDir: path.join(root, "dist"), emptyOutDir: true },
  test: {
    root,
    include: ["{client,collector,shared}/**/*.test.{ts,tsx}"],
  },
});
