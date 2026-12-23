import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  retries: 1,
  use: {
    baseURL: "http://localhost:8788",
    channel: "chrome", // Memakai Google Chrome bawaan runner GitHub Actions (cepat, tanpa download)
    headless: true,
    screenshot: "only-on-failure",
  },
});
