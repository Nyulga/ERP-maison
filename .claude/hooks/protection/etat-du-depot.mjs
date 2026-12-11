// État du dépôt sur le disque, lu par le hook quand le texte ne suffit pas (ADR 014) :
// le dossier où une sous-commande s'exécute (`cd`, `git -C`), un chemin qu'un
// `git checkout --` écraserait (dossier, ou fichier suivi modifié), et un worktree dont
// les hooks git n'ont pas été installés (`.husky/_` absent : aucun hook ne tourne).
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const CHANGEMENTS_DE_DOSSIER = new Set([
  "cd",
  "pushd",
  "set-location",
  "sl",
  "chdir",
]);
const IDENTIFIANT = /^[a-z0-9][a-z0-9-]*$/i;

/** `/c/Users/…` (chemin de Git Bash) devient `C:/Users/…` sous Windows. */
const cheminNatif = (chemin) =>
  process.platform === "win32"
    ? chemin.replace(/^\/([a-zA-Z])(\/|$)/, (_, lecteur) => `${lecteur}:/`)
    : chemin;

/** Dossier résolu depuis `depart` (`..`, chemin Git Bash et absolu compris). */
export const resoudre = (depart, chemin) =>
  resolve(depart, cheminNatif(chemin));

/** Dossier après un `cd <chemin>` éventuel en tête de la sous-commande. */
export function dossierApres(dossier, valeurs) {
  if (!CHANGEMENTS_DE_DOSSIER.has(valeurs[0])) return dossier;
  const cible = valeurs.slice(1).find((mot) => !mot.startsWith("-"));
  return cible ? resoudre(dossier, cible) : dossier;
}

/**
 * Vrai si `git checkout -- <chemin>` y effacerait du travail : un dossier, un fichier
 * suivi modifié, ou un état que git ne sait pas lire (refus par prudence).
 */
export function cheminAEcraser(dossier, chemin) {
  const absolu = resoudre(dossier, chemin);
  if (existsSync(absolu) && statSync(absolu).isDirectory()) return true;
  const diff = spawnSync(
    "git",
    ["-C", dossier, "diff", "--quiet", "HEAD", "--", `:(icase)${chemin}`],
    { stdio: "ignore" },
  );
  return diff.status !== 0;
}

/** Racine du worktree `.worktrees/<id>` qui contient le dossier, ou null. */
function racineDeWorktree(dossier) {
  const parties = dossier.replaceAll("\\", "/").split("/");
  const position = parties.lastIndexOf(".worktrees");
  if (position < 0 || !IDENTIFIANT.test(parties[position + 1] ?? ""))
    return null;
  return parties.slice(0, position + 2).join("/");
}

/** Premier dossier parent (lui compris) qui contient `.git`, ou null. */
function racineDuDepot(dossier) {
  let courant = dossier;
  while (!existsSync(join(courant, ".git"))) {
    const parent = dirname(courant);
    if (parent === courant) return null;
    courant = parent;
  }
  return courant;
}

/**
 * Vrai si les hooks git du dépôt ou du worktree n'ont jamais été installés : il porte
 * `.husky/` (ou c'est un worktree) mais pas `.husky/_`, que crée `pnpm install`.
 */
export function hooksAbsents(dossier) {
  const worktree = racineDeWorktree(dossier);
  if (worktree) return !existsSync(join(worktree, ".husky", "_"));
  const racine = racineDuDepot(dossier);
  if (!racine || !existsSync(join(racine, ".husky"))) return false;
  return !existsSync(join(racine, ".husky", "_"));
}
