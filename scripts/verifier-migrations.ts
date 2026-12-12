// Vérification des migrations (`Test migrations`, chore pistes-tests) :
// `pnpm exec tsx scripts/verifier-migrations.ts`. Deux contrôles, sortie en code 1 au
// premier écart :
// 1. **Depuis zéro** : crée une base locale jetable `erp_migrations`, y applique toutes
//    les migrations de `drizzle/` dans l'ordre du journal, vérifie que chacune est
//    enregistrée, puis supprime la base — même en cas d'échec.
// 2. **Schéma sans migration** : `drizzle-kit generate` lancé sur une copie temporaire de
//    `drizzle/` ne doit rien produire ; un fichier SQL nouveau veut dire qu'un
//    `*.schema.ts` a changé sans sa migration. Le vrai `drizzle/` n'est jamais écrit.
// L'URL est celle de `DATABASE_URL_TEST` (sinon `DATABASE_URL`), base remplacée par
// `erp_migrations` ; la garde de `scripts/base-locale.ts` refuse tout serveur non local.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative } from "node:path";
import { Client } from "pg";
import {
  lireUrlBaseLocale,
  lireVariableLocale,
  reinitialiserBaseLocale,
} from "./base-locale";

const BASE_MIGRATIONS = "erp_migrations";
const DOSSIER_MIGRATIONS = "drizzle";
const JOURNAL = join(DOSSIER_MIGRATIONS, "meta", "_journal.json");
const SCHEMA = "./src/assemblage/schema.ts";
const DRIZZLE_KIT = join("node_modules", "drizzle-kit", "bin.cjs");
const BASE_D_ADMINISTRATION = "postgres";
/** Ce que `drizzle-kit generate` écrit quand le schéma est couvert par les migrations. */
const AUCUN_CHANGEMENT = /No schema changes/;

/** L'URL de `erp_migrations` sur le serveur local des tests ; lève sinon. */
function lireUrlBaseMigrations(): URL {
  const brute = lireVariableLocale("DATABASE_URL_TEST", "DATABASE_URL");
  if (!URL.canParse(brute)) return lireUrlBaseLocale("", BASE_MIGRATIONS);
  const url = new URL(brute);
  url.pathname = `/${BASE_MIGRATIONS}`;
  return lireUrlBaseLocale(url.href, BASE_MIGRATIONS);
}

/** Supprime `erp_migrations` si elle existe ; revérifie l'URL avant toute connexion. */
async function supprimerBase(url: URL): Promise<void> {
  const administration = new URL(lireUrlBaseLocale(url.href, BASE_MIGRATIONS));
  administration.pathname = `/${BASE_D_ADMINISTRATION}`;
  const client = new Client({ connectionString: administration.href });
  await client.connect();
  try {
    await client.query(
      `DROP DATABASE IF EXISTS ${BASE_MIGRATIONS} WITH (FORCE)`,
    );
  } finally {
    await client.end();
  }
}

/** Nombre de migrations que Drizzle a enregistrées comme appliquées. */
async function compterMigrationsAppliquees(url: URL): Promise<number> {
  const client = new Client({ connectionString: url.href });
  await client.connect();
  try {
    const { rows } = await client.query<{ nombre: number }>(
      "SELECT count(*)::int AS nombre FROM drizzle.__drizzle_migrations",
    );
    return rows[0]?.nombre ?? 0;
  } finally {
    await client.end();
  }
}

/** Applique toutes les migrations sur une base neuve, puis la supprime ; lève sur un écart. */
async function verifierDepuisZero(): Promise<void> {
  const attendues = JSON.parse(readFileSync(JOURNAL, "utf8")).entries.length;
  const url = lireUrlBaseMigrations();
  await supprimerBase(url);
  try {
    await reinitialiserBaseLocale(url, BASE_MIGRATIONS);
    const appliquees = await compterMigrationsAppliquees(url);
    if (appliquees !== attendues) {
      throw new Error(
        `Migrations : ${appliquees} appliquées sur ${attendues} au journal.`,
      );
    }
    console.info(`Depuis zéro : ${appliquees} migrations appliquées.`);
  } finally {
    await supprimerBase(url);
  }
}

/**
 * Chemin de la copie relatif au dossier courant : `drizzle-kit` (0.31) colle le dossier
 * courant devant `--out`, même absolu. Une copie sur un autre disque n'a pas de chemin
 * relatif : refusée plutôt que lue au mauvais endroit.
 */
function cheminRelatif(copie: string): string {
  const chemin = relative(process.cwd(), copie);
  if (isAbsolute(chemin)) {
    throw new Error(`Copie temporaire hors du disque du projet : ${copie}.`);
  }
  return chemin;
}

/**
 * Les fichiers que `drizzle-kit generate` ajouterait à `drizzle/`, sans y écrire.
 * `drizzle-kit` sort en code 0 même sur une erreur : sans fichier nouveau, seul son
 * message « No schema changes » vaut réponse ; tout autre cas lève (jamais un faux vert).
 */
function fichiersQueGenererait(): string[] {
  const copie = mkdtempSync(join(tmpdir(), "erp-migrations-"));
  try {
    cpSync(DOSSIER_MIGRATIONS, copie, { recursive: true });
    const avant = new Set(readdirSync(copie));
    const generer = [DRIZZLE_KIT, "generate", "--dialect", "postgresql"];
    const sortie = ["--schema", SCHEMA, "--out", cheminRelatif(copie)];
    const resultat = spawnSync(process.execPath, [...generer, ...sortie], {
      encoding: "utf8",
    });
    const nouveaux = readdirSync(copie).filter((nom) => !avant.has(nom));
    const confirme = AUCUN_CHANGEMENT.test(resultat.stdout ?? "");
    if (resultat.status !== 0 || (nouveaux.length === 0 && !confirme)) {
      throw new Error(
        `drizzle-kit generate n'a pas répondu :\n${resultat.stdout}${resultat.stderr}`,
      );
    }
    return nouveaux;
  } finally {
    rmSync(copie, { recursive: true, force: true });
  }
}

/** Lève si un schéma a changé sans la migration qui va avec. */
function verifierSchemaSansMigration(): void {
  const nouveaux = fichiersQueGenererait();
  if (nouveaux.length > 0) {
    throw new Error(
      `Schéma modifié sans migration : drizzle-kit generate produirait ${nouveaux.join(", ")}. Lancer \`pnpm db:generate\`, relire le SQL, le committer à part.`,
    );
  }
  console.info("Schéma : aucune migration manquante.");
}

async function verifier(): Promise<void> {
  await verifierDepuisZero();
  verifierSchemaSansMigration();
}

verifier().catch((erreur: unknown) => {
  console.error(erreur instanceof Error ? erreur.message : erreur);
  process.exitCode = 1;
});
