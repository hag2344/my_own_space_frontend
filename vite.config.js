import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
  // ===== 테스트 (Vitest) =====
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    include: ["src/**/*.test.{js,jsx}"],
    // 날짜 계산이 실행 환경(PC/CI)에 따라 달라지지 않게 한국 시간대로 고정
    env: { TZ: "Asia/Seoul" },
    css: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{js,jsx}"],
      exclude: ["src/test/**", "src/main.jsx", "src/**/*.test.{js,jsx}"],
      reporter: ["text", "html"],
    },
  },
});
