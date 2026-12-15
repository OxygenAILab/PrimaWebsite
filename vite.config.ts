import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    proxy: {
      "/changelog/api": "http://127.0.0.1:8091",
    },
  },
  preview: {
    proxy: {
      "/changelog/api": "http://127.0.0.1:8091",
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        beta: resolve(__dirname, "beta/index.html"),
        reservation: resolve(__dirname, "reservation/index.html"),
        about: resolve(__dirname, "about/index.html"),
        "how-it-works": resolve(__dirname, "how-it-works/index.html"),
        roadmap: resolve(__dirname, "roadmap/index.html"),
        pricing: resolve(__dirname, "pricing/index.html"),
        security: resolve(__dirname, "security/index.html"),
        scenarios: resolve(__dirname, "scenarios/index.html"),
        "model-list": resolve(__dirname, "model-list/index.html"),
        faq: resolve(__dirname, "faq/index.html"),
        download: resolve(__dirname, "download/index.html"),
        changelog: resolve(__dirname, "changelog/index.html"),
        privacy: resolve(__dirname, "privacy/index.html"),
        terms: resolve(__dirname, "terms/index.html"),
        "plan-overview": resolve(__dirname, "plans/overview/index.html"),
        "plan-free": resolve(__dirname, "plans/free/index.html"),
        "plan-basic": resolve(__dirname, "plans/basic/index.html"),
        "plan-plus": resolve(__dirname, "plans/plus/index.html"),
        "plan-pro": resolve(__dirname, "plans/pro/index.html"),
        "plan-prima": resolve(__dirname, "plans/prima/index.html"),
      },
    },
  },
});
