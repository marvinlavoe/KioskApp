import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    // Proxy configuration for development to avoid CORS issues
    // Use /api-proxy/prefix in your API calls during development
    // e.g., fetch('/api-proxy/https://litt-crm-backend.onrender.com/api/...')
    proxy: {
      '/api-proxy': {
        target: 'https://litt-crm-backend.onrender.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-proxy\//, ''),
      },
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
