import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

/**
 * Mounts the Express API inside the Vite dev server, so `npm run dev` serves
 * the SPA and /api from one origin (no proxy, no CORS, no second process).
 * In production the same router runs as a Vercel serverless function.
 *
 * The app is imported lazily and only in serve mode so production builds
 * never evaluate the server's environment validation.
 */
function apiDevServer(): Plugin {
  return {
    name: "portfolio-api-dev",
    apply: "serve",
    async configureServer(server) {
      const { createApp } = await import("./server/app");
      // Mount the Express *app* (not a bare Router) so its expressInit
      // middleware augments the connect response with Express methods.
      server.middlewares.use(createApp() as unknown as Parameters<typeof server.middlewares.use>[1]);
    },
  };
}

export default defineConfig({
  plugins: [react(), apiDevServer()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          motion: ["framer-motion"],
        },
      },
    },
  },
});
