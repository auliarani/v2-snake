import { expect, test } from "@playwright/test";

test("starts a two-player learning game", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Hitung/i })).toBeVisible();
  await page.getByRole("button", { name: /Mulai bermain/i }).click();
  await expect(page.getByRole("heading", { name: /Siapa yang naik/i })).toBeVisible();
  await page.getByRole("button", { name: /Mulai petualangan/i }).click();
  await expect(page.getByLabel("Papan permainan 50 kotak")).toBeVisible();
  await page.getByRole("button", { name: /Lempar dadu/i }).click();
  await expect(page.getByRole("dialog")).toBeVisible({ timeout: 5000 });
});

test("opens teacher dashboard", async ({ page }) => {
  await page.goto("/");
  if (await page.getByLabel("Buka menu").isVisible()) await page.getByLabel("Buka menu").click();
  await page.getByRole("button", { name: "Dashboard Guru" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard Guru" })).toBeVisible();
  await expect(page.getByRole("button", { name: /CSV/ })).toBeVisible();
});
