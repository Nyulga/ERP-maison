// Ce que partagent les remises à zéro des bases locales jetables — `erp_e2e` (ADR 018) et
// `erp_test` (ADR 023) : la garde de l'URL, la lecture de la variable qui la porte, puis
// la création, le vidage et la migration de la base. Une remise à zéro efface tout : elle
// ne vise qu'une base nommée d'un serveur local.
//
// `pg` lit l'URL avec `pg-connection-string`, pas avec `URL` : un paramètre de requête
// (`?host=`, `?port=`…) l'emporte sur l'hôte écrit dans l'URL, et le schéma `socket:` prend
// le chemin pour hôte. La garde n'admet donc qu'une forme : `postgres://` ou
// `postgresql://`, hôte local, chemin `/<base>`, sans paramètre de requête ni fragment,
// sans espace ni `%` (que `pg-connection-string` réencode avant de relire l'URL).
import { existsSync } from "node:fs";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, Pool } from "pg";

/** Base des tests d'intégration, remise à zéro puis seedée (ADR 023). */
export const BASE_TEST = "erp_test";

/** Base de démonstration, remise à zéro puis remplie pour regarder les écrans. */
export const BASE_DEMO = "erp_demo";

const PROTOCOLES_POSTGRES = new Set(["postgres:", "postgresql:"]);
const HOTES_LOCAUX = new Set(["localhost", "127.0.0.1", "[::1]"]);
const FICHIER_LOCAL = ".env.local";
const BASE_D_ADMINISTRATION = "postgres";

/** Vrai seulement pour une URL que `pg` comprendra comme `base` sur ce poste. */
function designeLaBaseLocale(brute: string, base: string): boolean {
  if (/[\s%]/.test(brute) || !URL.canParse(brute)) return false;
  const url = new URL(brute);
  return (
    PROTOCOLES_POSTGRES.has(url.protocol) &&
    HOTES_LOCAUX.has(url.hostname) &&
    url.pathname === `/${base}` &&
    url.search === "" &&
    url.hash === ""
  );
}

/** L'URL de la base ; lève avant toute connexion si elle désigne autre chose. */
export function lireUrlBaseLocale(brute: string, base: string): URL {
  if (!designeLaBaseLocale(brute, base)) {
    throw new Error(
      `Refus : seule la base locale ${base} se remet à zéro par ce script (URL sans paramètre de requête).`,
    );
  }
  return new URL(brute);
}

/**
 * La première des variables posée, sinon une chaîne vide (que la garde refuse).
 * `.env.local` est chargé avant, et n'écrase jamais une variable déjà posée.
 */
export function lireVariableLocale(...noms: string[]): string {
  if (existsSync(FICHIER_LOCAL)) process.loadEnvFile(FICHIER_LOCAL);
  const nom = noms.find((candidat) => process.env[candidat] !== undefined);
  return nom ? (process.env[nom] ?? "") : "";
}

/** Crée la base si elle n'existe pas encore, depuis la base d'administration. */
async function creerSiAbsente(url: URL, base: string): Promise<void> {
  const administration = new URL(url);
  administration.pathname = `/${BASE_D_ADMINISTRATION}`;
  const client = new Client({ connectionString: administration.href });
  await client.connect();
  try {
    const { rowCount } = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [base],
    );
    if (rowCount === 0) await client.query(`CREATE DATABASE ${base}`);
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

/**
 * Crée la base si elle manque, la vide entièrement, puis applique les migrations de
 * `drizzle/`. Revérifie l'URL d'abord : aucune écriture sans la garde.
 */
export async function reinitialiserBaseLocale(
  url: URL,
  base: string,
): Promise<void> {
  const verifiee = lireUrlBaseLocale(url.href, base);
  await creerSiAbsente(verifiee, base);
  await viderEtMigrer(verifiee);
}
