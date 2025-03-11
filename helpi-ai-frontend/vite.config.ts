import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: true,
  },
  server: { port: 4001 },
  resolve: {
    alias: {
      "@": "/src/assets",
      events: "rollup-plugin-node-polyfills/polyfills/events",
    },
  },
});
