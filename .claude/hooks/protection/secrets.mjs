// Lecture des secrets `.env*` par une commande (ADR 012, 013, 014) : un mot qui cite ou
// peut désigner un `.env*`, un `grep -r` sur la racine (il ne respecte pas
// `.gitignore`), un `rg` qui lève `.gitignore` (`-u…`, `--no-ignore…`). Restent permis :
// la copie vers un worktree, le motif d'un `grep`, et `test -e|-f <chemin>`, qui ne
// lit rien.
import { citeUnSecret, segmentsDe } from "./chemins.mjs";
import { estUneOption, nomDeCommande } from "./decoupage.mjs";

const CHERCHEURS = new Set(["grep", "egrep", "fgrep"]);
const RACINES = new Set(["*"]);
const COPIE_ADMISE =
  /^cp (\S*\/)?\.env\.local (\S*\/)?\.worktrees\/[^/\s]+\/?(\.env\.local)?$/;
const RG_SANS_GITIGNORE = /^(-[a-z]*u[a-z]*$|--no-ig|--unr)/;
const TEST_D_EXISTENCE = /^-[ef]$/;
const REFUS_SECRET =
  "la commande cite ou peut désigner un secret .env* (seuls .env.example et " +
  "node scripts/preparer-worktree.mjs <id> sont admis)";

/** Nom de la commande, après les affectations de variables (`A=1 grep …`). */
export const premierNom = (valeurs) =>
  nomDeCommande(valeurs.find((mot) => !/^[\w$:]+=/.test(mot)) ?? "");

/** Le motif d'un grep (premier mot qui n'est pas une option), ou -1. */
export function positionDuMotif(valeurs) {
  if (!CHERCHEURS.has(premierNom(valeurs))) return -1;
  return valeurs.findIndex((mot, i) => i > 0 && !estUneOption(mot));
}

// `.`, `src/..`, `..` : la racine ou un dossier qui la contient.
const surLaRacine = (chemin) =>
  RACINES.has(chemin) ||
  segmentsDe(chemin).every((segment) => segment === "..");

/** Un grep récursif sur la racine (`.`, `src/..`) lit aussi `.env.local`. */
function grepSurLaRacine(valeurs, motif) {
  if (motif < 0) return false;
  const recursif = valeurs.some((mot) => /^(-[a-z]*r|--rec)/.test(mot));
  const fichiers = valeurs.slice(motif + 1).filter((mot) => !estUneOption(mot));
  return recursif && (fichiers.length === 0 || fichiers.some(surLaRacine));
}

const rgSansGitignore = (valeurs) =>
  premierNom(valeurs) === "rg" &&
  valeurs.some((mot) => RG_SANS_GITIGNORE.test(mot));

/** `test -e|-f <chemin>` ou `[ -f <chemin> ]` : l'existence, pas le contenu. */
function testDExistence(valeurs) {
  const nom = premierNom(valeurs);
  const [, option, , fin] = valeurs;
  if (nom === "test")
    return valeurs.length === 3 && TEST_D_EXISTENCE.test(option);
  return (
    nom === "[" &&
    valeurs.length === 4 &&
    TEST_D_EXISTENCE.test(option) &&
    fin === "]"
  );
}

/** Raison du refus d'une lecture de secret par la sous-commande, ou null. */
export function secretInterdit({ valeurs, scrutes, cibles, motif }) {
  if (rgSansGitignore(valeurs)) {
    return "rg -u|--no-ignore lève .gitignore et lirait les secrets .env*";
  }
  if (testDExistence(valeurs) && cibles.length === 0) return null;
  const texte = [...scrutes, ...cibles].join(" ");
  if (COPIE_ADMISE.test(texte) && !texte.includes("..")) return null;
  if (citeUnSecret(texte) || grepSurLaRacine(valeurs, motif)) {
    return REFUS_SECRET;
  }
  return null;
}
