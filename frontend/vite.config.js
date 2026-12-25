import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  const rootDir = fileURLToPath(new URL(".", import.meta.url));
  const env = loadEnv(mode, rootDir, "");
  const port = Number(env.VITE_PORT || env.PORT || 5173);

  return {
    plugins: [react()],

    server: {
      port,
      strictPort: true,
    },

    preview: {
      port,
      strictPort: true,
    },

    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: "./src/test/setup.js",
      css: true,
    },
  };
});
