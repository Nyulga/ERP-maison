// Amorçage d'un worktree (ADR 013, 014) : `node scripts/preparer-worktree.mjs <id>` copie
// les fichiers d'environnement locaux (`.env*`, sauf `.env.example` qui est versionné) du
// dossier principal du dépôt vers `.worktrees/<id>/`, puis y lance
// `pnpm install --frozen-lockfile` et vérifie que les hooks git sont installés
// (`.husky/_`). La règle `deny` de Claude Code refuse `cp` d'un secret (elle compte la
// source comme une lecture) : ce script fait la copie sans jamais afficher un contenu,
// seulement les noms des fichiers. Sans `.husky/_`, aucun hook ne tourne dans le
// worktree : commit et push y passeraient sans contrôle.
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const IDENTIFIANT = /^[a-z0-9][a-z0-9-]*$/;
const FICHIER_D_ENVIRONNEMENT = /^\.env/i;
const MODELE_VERSIONNE = /^\.env\.example$/i;

/** Dossier principal du dépôt, même lancé depuis un worktree. */
function dossierPrincipal() {
  const commun = execFileSync(
    "git",
    ["rev-parse", "--path-format=absolute", "--git-common-dir"],
    { encoding: "utf8" },
  ).trim();
  return dirname(resolve(commun));
}

function arreter(message) {
  console.error(message);
  process.exit(1);
}

function fichiersACopier(source) {
  return readdirSync(source).filter(
    (nom) =>
      FICHIER_D_ENVIRONNEMENT.test(nom) &&
      !MODELE_VERSIONNE.test(nom) &&
      statSync(join(source, nom)).isFile(),
  );
}

const id = process.argv[2] ?? "";
if (!IDENTIFIANT.test(id)) {
  arreter(
    "Usage : node scripts/preparer-worktree.mjs <id> (ex. s01-mon-histoire)",
  );
}
const source = dossierPrincipal();
const cible = join(source, ".worktrees", id);
if (!existsSync(cible)) {
  arreter(
    `Worktree introuvable : .worktrees/${id}. Le créer d'abord (git worktree add).`,
  );
}
const noms = fichiersACopier(source);
for (const nom of noms) {
  if (existsSync(join(cible, nom))) {
    console.log(`déjà présent, conservé : ${nom}`);
    continue;
  }
  copyFileSync(join(source, nom), join(cible, nom));
  console.log(`copié : ${nom}`);
}
if (noms.length === 0) console.log("Aucun fichier .env* à copier.");

// Une commande sans arguments séparés : sous Windows, pnpm est un script `.cmd` qui
// exige un shell, et Node avertit (DEP0190) quand des arguments accompagnent un shell.
const installation = spawnSync("pnpm install --frozen-lockfile", {
  cwd: cible,
  shell: true,
  stdio: "inherit",
});
if (installation.status !== 0) {
  arreter(
    `pnpm install --frozen-lockfile a échoué dans .worktrees/${id} : corriger, puis relancer ce script.`,
  );
}
if (!existsSync(join(cible, ".husky", "_"))) {
  arreter(
    `Hooks git absents dans .worktrees/${id} (.husky/_ manquant) : commit et push n'y ` +
      "seraient pas contrôlés. Vérifier que HUSKY n'est pas à 0, puis relancer ce script.",
  );
}
console.log(
  `Worktree .worktrees/${id} prêt : dépendances installées, hooks git présents.`,
);
