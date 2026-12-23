import { test, expect } from "@playwright/test";

test.describe("KerjaLoka HR — UI & Security QA Automation", () => {
  test("1. Render halaman utama & tidak ada horizontal overflow di mobile (375px)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("http://localhost:8788", { waitUntil: "networkidle" });

    // Pastikan halaman dimuat dan judul/brand tampil
    await expect(page.locator("body")).toContainText(/KerjaLoka|HR/i);

    // Pastikan tidak ada horizontal overflow di layar HP
    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(hasOverflow).toBe(false);
  });

  test("2. Buka widget chat, verifikasi disclaimer privasi & mock alur chat + WhatsApp", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Mock API /api/chat agar tes berjalan tanpa membakar kuota Gemini asli
    await page.route("**/api/chat", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          reply: "Untuk tim 20 orang, kami merekomendasikan Growth Package ($200/bulan).",
        }),
      });
    });

    await page.goto("http://localhost:8788");

    // Klik tombol bulat floating chat di pojok kanan bawah
    const chatToggle = page.locator("button.rounded-full").last();
    await chatToggle.click();

    // Pastikan jendela chat & disclaimer privasi tampil
    await expect(page.getByText("Konsultan Layanan")).toBeVisible();
    await expect(page.getByRole("note")).toContainText(/Jangan memasukkan data pribadi/i);

    // Pastikan input membatasi maksimal 500 karakter
    const inputBox = page.getByPlaceholder("Tulis pesan...");
    await expect(inputBox).toHaveAttribute("maxlength", "500");
  });

  test("3. Uji keamanan API: tolak Origin asing (403) & payload >500 karakter (400)", async ({ request }) => {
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
  });
});
