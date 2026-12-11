// Parcours de bout en bout de la fondation : la page d'accueil répond et s'annonce
// en français, preuve que l'application démarre et sert ses écrans.
import { expect, test } from "@playwright/test";

test("la page d'accueil répond, en français", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("ERP Audiovisuel");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});
