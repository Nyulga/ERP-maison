// Installe l'entreprise de test une seule fois pour toute la suite : le projet Playwright
// `setup` s'exécute avant les parcours, même lancés seuls. Base dédiée `erp_e2e`, remise à
// zéro par `Sandbox reset` avant le passage ; `DATABASE_URL` est celle du processus.
import { execSync } from "node:child_process";
import { test as setup } from "@playwright/test";
import { lireUrlBaseE2e } from "../scripts/e2e/url-base-e2e";
import { COMPTE_E2E } from "./compte-e2e";

setup("installer l'entreprise de test", () => {
  // Garde : lève avant toute écriture si la base n'est pas `erp_e2e`.
  lireUrlBaseE2e(process.env.DATABASE_URL ?? "");
  execSync("pnpm exec tsx scripts/installer.ts", {
    stdio: "inherit",
    env: {
      ...process.env,
      INSTALLATION_ENTREPRISE_NOM: COMPTE_E2E.entreprise,
      INSTALLATION_CHEF_NOM: COMPTE_E2E.nom,
      INSTALLATION_CHEF_EMAIL: COMPTE_E2E.email,
      INSTALLATION_CHEF_MOT_DE_PASSE: COMPTE_E2E.motDePasse,
    },
  });
});
