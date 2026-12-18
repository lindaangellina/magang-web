import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Setiap permintaan ke /api... dari frontend diteruskan Vite ke backend (api-magang).
      // Browser hanya melihat SATU origin (localhost:5173), jadi CORS tidak terlibat di development.
      // /api/docs ikut diproksi: dokumentasi terbuka di http://localhost:5173/api/docs/
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/test/**", "src/main.tsx"],
      reporter: ["text", "html"],
    },
  },
});