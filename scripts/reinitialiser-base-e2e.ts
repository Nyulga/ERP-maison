// Remise à zéro de la base dédiée au test de bout en bout (`Sandbox reset`, ADR 018) :
// `pnpm exec tsx scripts/reinitialiser-base-e2e.ts`. Crée `erp_e2e` si elle manque, la
// vide entièrement, puis applique les migrations de `drizzle/`. URL lue dans
// `DATABASE_URL_E2E`, sinon `DATABASE_URL` ; `.env.local` n'écrase jamais une variable
// déjà posée. Refuse toute autre base que `erp_e2e`, et tout serveur qui n'est pas local
// (garde dans `scripts/base-locale.ts`) : une remise à zéro efface tout.
import { lireVariableLocale, reinitialiserBaseLocale } from "./base-locale";
import { BASE_E2E, lireUrlBaseE2e } from "./e2e/url-base-e2e";

async function reinitialiser(): Promise<void> {
  const url = lireUrlBaseE2e(
    lireVariableLocale("DATABASE_URL_E2E", "DATABASE_URL"),
  );
  await reinitialiserBaseLocale(url, BASE_E2E);
  console.info(`Base ${BASE_E2E} remise à zéro et migrée.`);
}

reinitialiser().catch((erreur: unknown) => {
  console.error(erreur instanceof Error ? erreur.message : erreur);
  process.exitCode = 1;
});
