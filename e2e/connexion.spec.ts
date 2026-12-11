// Parcours de bout en bout de s01 (AC1) : un chef installé se connecte et arrive sur
// l'accueil, qui relit en base son nom, son rôle et les réglages de son entreprise.
// Base dédiée `erp_e2e` (décision du PO, 2026-12-11), remise à zéro et migrée avant
// chaque passage par la commande `Sandbox reset`, puis désignée par `DATABASE_URL` dans
// l'environnement du processus : le serveur (`next dev`) et l'installation la lisent en
// priorité sur les fichiers d'environnement locaux, qui ne l'écrasent jamais. Séquence
// complète : docs/tests/s01-connexion-equipe.md. Le spec installe lui-même l'entreprise,
// avec des données fictives (règle `donnees-de-test`).
import { execSync } from "node:child_process";
import { expect, test } from "@playwright/test";

const CHEF = {
  entreprise: "Studio Démo E2E",
  nom: "Camille Démo",
  email: "chef.e2e@example.com",
  motDePasse: "mot-de-passe-e2e-1234",
};

/** Base dédiée aux parcours de bout en bout : jamais la base de dev ni celle des tests. */
const BASE_E2E = /\/erp_e2e(\?|$)/;

test.beforeAll(() => {
  // Sans cette garde, le serveur et l'installation liraient la base de développement.
  if (!BASE_E2E.test(process.env.DATABASE_URL ?? "")) {
    throw new Error(
      "DATABASE_URL doit désigner la base erp_e2e, remise à zéro avant le passage.",
    );
  }
  execSync("pnpm exec tsx scripts/installer.ts", {
    stdio: "inherit",
    env: {
      ...process.env,
      INSTALLATION_ENTREPRISE_NOM: CHEF.entreprise,
      INSTALLATION_CHEF_NOM: CHEF.nom,
      INSTALLATION_CHEF_EMAIL: CHEF.email,
      INSTALLATION_CHEF_MOT_DE_PASSE: CHEF.motDePasse,
    },
  });
});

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
