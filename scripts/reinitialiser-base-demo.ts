// Remise à zéro de la base de démonstration, celle où l'on regarde les écrans :
// `pnpm exec tsx scripts/reinitialiser-base-demo.ts`. Crée `erp_demo` si elle manque, la
// vide entièrement, applique les migrations de `drizzle/`, puis la remplit
// (`scripts/seed/seed-demo.ts`). URL lue dans `DATABASE_URL_DEMO` ; `.env.local` n'écrase
// jamais une variable déjà posée. Refuse toute autre base que `erp_demo`, et tout serveur
// qui n'est pas local (garde dans `scripts/base-locale.ts`). Le remplissage tourne sous la
// condition `react-server` : le code serveur commence par `import "server-only"`.
import { spawnSync } from "node:child_process";
import {
  BASE_DEMO,
  lireUrlBaseLocale,
  lireVariableLocale,
  reinitialiserBaseLocale,
} from "./base-locale";

const REMPLISSAGE = "scripts/seed/seed-demo.ts";

async function remettreAZero(): Promise<void> {
  const url = lireUrlBaseLocale(
    lireVariableLocale("DATABASE_URL_DEMO"),
    BASE_DEMO,
  );
  await reinitialiserBaseLocale(url, BASE_DEMO);
  const { status } = spawnSync(
    process.execPath,
    ["--conditions=react-server", "--import", "tsx", REMPLISSAGE],
    { stdio: "inherit", env: { ...process.env, DATABASE_URL_DEMO: url.href } },
  );
  if (status !== 0) throw new Error(`Le remplissage de ${BASE_DEMO} a échoué.`);
  console.info(`Base ${BASE_DEMO} remise à zéro, migrée et remplie.`);
}

remettreAZero().catch((erreur: unknown) => {
  console.error(erreur instanceof Error ? erreur.message : erreur);
  process.exitCode = 1;
});
