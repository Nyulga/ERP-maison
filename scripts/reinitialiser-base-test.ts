// Remise à zéro de la base des tests d'intégration (`Test reset`, ADR 023) :
// `pnpm exec tsx scripts/reinitialiser-base-test.ts`. Crée `erp_test` si elle manque, la
// vide entièrement, applique les migrations de `drizzle/`, puis la seed
// (`scripts/seed/seed-base-test.ts`). URL lue dans `DATABASE_URL_TEST` ; `.env.local`
// n'écrase jamais une variable déjà posée. Refuse toute autre base que `erp_test`, et tout
// serveur qui n'est pas local (garde dans `scripts/base-locale.ts`) : une remise à zéro
// efface tout. Le seed est relancé sous la condition `react-server`, comme
// `scripts/installer.ts` : le code serveur commence par `import "server-only"`.
import { spawnSync } from "node:child_process";
import {
  BASE_TEST,
  lireUrlBaseLocale,
  lireVariableLocale,
  reinitialiserBaseLocale,
} from "./base-locale";

const SEED = "scripts/seed/seed-base-test.ts";

/** Lance le seed sur l'URL vérifiée ; lève s'il échoue. */
function seeder(url: URL): void {
  const resultat = spawnSync(
    process.execPath,
    ["--conditions=react-server", "--import", "tsx", SEED],
    {
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL_TEST: url.href },
    },
  );
  if (resultat.status !== 0) {
    throw new Error(`Le seed de ${BASE_TEST} a échoué.`);
  }
}

async function reinitialiser(): Promise<void> {
  const url = lireUrlBaseLocale(
    lireVariableLocale("DATABASE_URL_TEST"),
    BASE_TEST,
  );
  await reinitialiserBaseLocale(url, BASE_TEST);
  seeder(url);
  console.info(`Base ${BASE_TEST} remise à zéro, migrée et seedée.`);
}

reinitialiser().catch((erreur: unknown) => {
  console.error(erreur instanceof Error ? erreur.message : erreur);
  process.exitCode = 1;
});
