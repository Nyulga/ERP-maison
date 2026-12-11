import { expect, test } from "@playwright/test";

test("la page d'accueil répond, en français", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("ERP Audiovisuel");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});
