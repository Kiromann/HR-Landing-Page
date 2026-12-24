import { test, expect } from "@playwright/test";

test.describe("KerjaLoka HR — UI & Security QA Automation", () => {
  test("1. Render halaman utama & tidak ada horizontal overflow di mobile (375px)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("http://localhost:8788", { waitUntil: "networkidle" });

    await expect(page.locator("body")).toContainText(/KerjaLoka|HR/i);

    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(hasOverflow).toBe(false);
  });

  test("2. Buka widget chat, verifikasi disclaimer privasi & batas input", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("http://localhost:8788", { waitUntil: "networkidle" });

    // Klik semua tombol bulat yang terlihat sampai jendela "Chatbot Consultant" terbuka
    const roundButtons = page.locator("button.rounded-full");
    const count = await roundButtons.count();

    for (let i = 0; i < count; i++) {
      const btn = roundButtons.nth(i);
      if (await btn.isVisible()) {
        await btn.click();
        if (await page.getByText("Chatbot Consultant").isVisible()) {
          break;
        }
      }
    }

    // Pastikan judul jendela chat, disclaimer privasi, dan batas 500 karakter sesuai dengan ChatAi.tsx
    await expect(page.getByText("Chatbot Consultant")).toBeVisible();
    await expect(page.getByRole("note")).toContainText(/Do not include personal data/i);

    const inputBox = page.getByPlaceholder("Write a message...");
    await expect(inputBox).toBeVisible();
    await expect(inputBox).toHaveAttribute("maxlength", "500");
  });

  test("3. Uji keamanan API: tolak Origin asing (403), payload >500 karakter (400), token kosong (400), & non-JSON (415)", async ({ request }) => {
    // Skenario A: Tembak /api/chat dari domain asing -> harus 403
    const badOriginRes = await request.post("http://localhost:8788/api/chat", {
      headers: {
        "Content-Type": "application/json",
        Origin: "https://evil-attacker.com",
      },
      data: { message: "Halo", turnstileToken: "1x00000000000000000000AA" },
    });
    expect(badOriginRes.status()).toBe(403);

    // Skenario B: Kirim pesan 501 karakter dari Origin valid -> harus 400
    const longMessage = "a".repeat(501);
    const longPayloadRes = await request.post("http://localhost:8788/api/chat", {
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:8788",
      },
      data: { message: longMessage, turnstileToken: "1x00000000000000000000AA" },
    });
    expect(longPayloadRes.status()).toBe(400);

    // Skenario C: Kirim pesan tanpa token Turnstile -> harus 400
    const missingTokenRes = await request.post("http://localhost:8788/api/chat", {
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:8788",
      },
      data: { message: "Halo" },
    });
    expect(missingTokenRes.status()).toBe(400);

    // Skenario D: Kirim dengan Content-Type bukan JSON -> harus 415
    const wrongContentTypeRes = await request.post("http://localhost:8788/api/chat", {
      headers: {
        "Content-Type": "text/plain",
        Origin: "http://localhost:8788",
      },
      data: "Halo",
    });
    expect(wrongContentTypeRes.status()).toBe(415);
  });
});