// Remise à zéro de la base dédiée au test de bout en bout (`Sandbox reset`, ADR 018) :
// `pnpm exec tsx scripts/reinitialiser-base-e2e.ts`. Crée `erp_e2e` si elle manque, la
// vide entièrement, puis applique les migrations de `drizzle/`. URL lue dans
// `DATABASE_URL_E2E`, sinon `DATABASE_URL` ; `.env.local` n'écrase jamais une variable
// déjà posée. Refuse toute autre base que `erp_e2e`, et tout serveur qui n'est pas local
// (garde dans `e2e/url-base-e2e.ts`) : une remise à zéro efface tout.
import { existsSync } from "node:fs";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, Pool } from "pg";
import { BASE_E2E, lireUrlBaseE2e } from "./e2e/url-base-e2e";

const FICHIER_LOCAL = ".env.local";
const BASE_D_ADMINISTRATION = "postgres";

/** L'URL de la base e2e, après avoir vérifié qu'elle désigne `erp_e2e` sur ce poste. */
function lireUrlE2e(): URL {
  if (existsSync(FICHIER_LOCAL)) process.loadEnvFile(FICHIER_LOCAL);
  return lireUrlBaseE2e(
    process.env.DATABASE_URL_E2E ?? process.env.DATABASE_URL ?? "",
  );
}

/** Crée la base e2e si elle n'existe pas encore, depuis la base d'administration. */
async function creerSiAbsente(url: URL): Promise<void> {
  const administration = new URL(url);
  administration.pathname = `/${BASE_D_ADMINISTRATION}`;
  const client = new Client({ connectionString: administration.href });
  await client.connect();
  try {
    const { rowCount } = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [BASE_E2E],
    );
    if (rowCount === 0) await client.query(`CREATE DATABASE ${BASE_E2E}`);
  } finally {
    await client.end();
  }
}

/** Vide la base (tables, types, journal des migrations) puis la migre. */
async function viderEtMigrer(url: URL): Promise<void> {
  const pool = new Pool({ connectionString: url.href });
  try {
    await pool.query("DROP SCHEMA IF EXISTS drizzle CASCADE");
    await pool.query("DROP SCHEMA IF EXISTS public CASCADE");
    await pool.query("CREATE SCHEMA public");
    await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  } finally {
    await pool.end();
  }
}

async function reinitialiser(): Promise<void> {
  const url = lireUrlE2e();
  await creerSiAbsente(url);
  await viderEtMigrer(url);
  console.info(`Base ${BASE_E2E} remise à zéro et migrée.`);
}

reinitialiser().catch((erreur: unknown) => {
  console.error(erreur instanceof Error ? erreur.message : erreur);
  process.exitCode = 1;
});
