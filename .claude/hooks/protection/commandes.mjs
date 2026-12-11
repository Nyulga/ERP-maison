// Analyse d'une commande Bash ou PowerShell (ADR 012, ADR 013). Chaque sous-commande
// est lue deux fois : barres obliques inverses changées en `/` (chemins Windows), puis
// retirées (`core.hooks\Path` → `core.hookspath`). Un message de commit, et le motif
// d'un `grep`, ne sont jamais analysés : ils citent, ils n'exécutent pas.
import { citeUnSecret } from "./chemins.mjs";
import {
  contournementGlobal,
  contournementInterdit,
} from "./contournements.mjs";
import { decouper, estUneOption, nomDeCommande } from "./decoupage.mjs";
import { suppressionInterdite } from "./destructions.mjs";
import { ecritureParCommande } from "./ecritures.mjs";
import { gitInterdit, positionsDesMessages } from "./git.mjs";

const VARIANTES = [
  { transformer: (texte) => texte.replaceAll("\\", "/"), chemins: true },
  { transformer: (texte) => texte.replaceAll("\\", ""), chemins: false },
];
// Ces commandes affichent ou cherchent du texte : elles mentionnent un motif sans le
// lancer.
const MENTIONS = new Set([
  "echo",
  "printf",
  "write-output",
  "write-host",
  "grep",
  "egrep",
  "fgrep",
]);
const CHERCHEURS = new Set(["grep", "egrep", "fgrep"]);
const RACINES = new Set([".", "./", "*", ".."]);
const COMMANDES_IMBRIQUEES = new Set(["-c", "/c", "-command", "eval"]);
const COPIE_ADMISE =
  /^cp (\S*\/)?\.env\.local (\S*\/)?\.worktrees\/[^/\s]+\/?(\.env\.local)?$/;
const PREPARATION_DE_WORKTREE =
  /^node (\S*\/)?scripts\/preparer-worktree\.mjs [a-z0-9][a-z0-9-]*$/;
const REFUS_SECRET =
  "la commande cite ou peut désigner un secret .env* (seuls .env.example et " +
  "node scripts/preparer-worktree.mjs <id> sont admis)";

const premierNom = (valeurs) =>
  nomDeCommande(valeurs.find((mot) => !/^[\w$:]+=/.test(mot)) ?? "");

/** Le motif d'un grep (premier mot qui n'est pas une option), ou -1. */
function positionDuMotif(valeurs) {
  if (!CHERCHEURS.has(premierNom(valeurs))) return -1;
  return valeurs.findIndex((mot, i) => i > 0 && !estUneOption(mot));
}

/** Un grep récursif sur la racine lit aussi `.env.local`. */
function grepSurLaRacine(valeurs, motif) {
  if (motif < 0) return false;
  const recursif = valeurs.some((mot) => /^(-[a-z]*r|--rec)/.test(mot));
  const fichiers = valeurs.slice(motif + 1).filter((mot) => !estUneOption(mot));
  return (
    recursif && (fichiers.length === 0 || fichiers.some((f) => RACINES.has(f)))
  );
}

function secretInterdit({ valeurs, scrutes, cibles, motif }) {
  const texte = [...scrutes, ...cibles].join(" ");
  if (COPIE_ADMISE.test(texte) && !texte.includes("..")) return null;
  if (citeUnSecret(texte) || grepSurLaRacine(valeurs, motif)) {
    return REFUS_SECRET;
  }
  return null;
}

function analyserVariante(sousCommande, variante) {
  const valeurs = sousCommande.mots.map((mot) =>
    variante.transformer(mot.texte),
  );
  const cibles = sousCommande.cibles.map((mot) =>
    variante.transformer(mot.texte),
  );
  const exemptes = positionsDesMessages(valeurs);
  const motif = positionDuMotif(valeurs);
  const scrutes = valeurs.filter((_, i) => !exemptes.has(i) && i !== motif);
  const mention = MENTIONS.has(premierNom(valeurs));
  return (
    secretInterdit({ valeurs, scrutes, cibles, motif }) ??
    (mention ? null : contournementInterdit(scrutes)) ??
    (mention ? null : gitInterdit(scrutes)) ??
    (variante.chemins ? suppressionInterdite(scrutes) : null) ??
    ecritureParCommande(scrutes, cibles)
  );
}

/** Une commande passée en texte à `bash -c`, `cmd /c`, `eval`… est analysée aussi. */
function imbriqueeInterdite({ mots }) {
  const imbriquee = mots.find(
    (mot, i) =>
      mot.cite && i > 0 && COMMANDES_IMBRIQUEES.has(mots[i - 1].texte),
  );
  return imbriquee ? commandeInterdite(imbriquee.texte) : null;
}

function sousCommandeInterdite(sousCommande) {
  for (const variante of VARIANTES) {
    const raison = analyserVariante(sousCommande, variante);
    if (raison) return raison;
  }
  return imbriqueeInterdite(sousCommande);
}

/** Raison du refus de la commande, ou null si elle est permise. */
export function commandeInterdite(commande) {
  const normalisee = commande.trim().toLowerCase().replaceAll("\\", "/");
  if (PREPARATION_DE_WORKTREE.test(normalisee)) return null;
  const globale = contournementGlobal(commande);
  if (globale) return globale;
  for (const sousCommande of decouper(commande)) {
    const raison = sousCommandeInterdite(sousCommande);
    if (raison) return raison;
  }
  return null;
}
