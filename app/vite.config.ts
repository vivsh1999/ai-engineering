import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Lessons import the real, runnable example files from ../examples and ../agents.
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { port: 5178, fs: { allow: [".."] } },
});
