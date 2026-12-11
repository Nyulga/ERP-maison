// Parcours de bout en bout de s01 (AC1) : un chef installé se connecte et arrive sur
// l'accueil, qui relit en base son nom, son rôle et les réglages de son entreprise.
// L'entreprise est installée une seule fois par `installation.setup.ts` (base dédiée
// `erp_e2e`, remise à zéro par `Sandbox reset`) ; le compte vient de `compte-e2e.ts`.
// Séquence complète : docs/tests/s01-connexion-equipe.md.
import { expect, test } from "@playwright/test";
import { COMPTE_E2E as CHEF } from "./compte-e2e";

test("AC1 — se connecter affiche le nom, le rôle et les réglages", async ({
  page,
}) => {
  await page.goto("/connexion");
  await page.getByTestId("champ-email").fill(CHEF.email);
  await page.getByTestId("champ-mot-de-passe").fill(CHEF.motDePasse);
  await page.getByTestId("bouton-connexion").click();

  await expect(page).toHaveURL("/");
  await expect(page.getByTestId("membre-nom")).toHaveText(CHEF.nom);
  await expect(page.getByTestId("membre-role")).toHaveText("Chef d'entreprise");
  await expect(page.getByTestId("reglage-taux-horaire")).toHaveText(
    /65,00\s*€/,
  );
  await expect(page.getByTestId("reglage-taux-tva")).toHaveText(/20\s*%/);
});
