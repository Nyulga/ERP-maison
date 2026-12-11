// Analyse d'une commande Bash ou PowerShell (ADR 012, 013, 014). Chaque sous-commande
// est lue deux fois : barres obliques inverses changées en `/` (chemins Windows), puis
// retirées (`core.hooks\Path` → `core.hookspath`). Le texte cité (message de commit,
// corps d'une pull request, motif d'un `grep`) n'est jamais analysé : il cite, il
// n'exécute pas. Le dossier de chaque sous-commande suit les `cd` qui la précèdent.
import {
  contournementGlobal,
  contournementInterdit,
} from "./contournements.mjs";
import { decouper, nomDeCommande } from "./decoupage.mjs";
import { suppressionInterdite } from "./destructions.mjs";
import { ecritureParCommande, INTERPRETEURS } from "./ecritures.mjs";
import { dossierApres } from "./etat-du-depot.mjs";
import { gitInterdit } from "./git.mjs";
import { positionDuMotif, premierNom, secretInterdit } from "./secrets.mjs";
import { suppressionParLeCode } from "./suppressions-code.mjs";
import { positionsDesTextes, sansMessageEnHeredoc } from "./textes.mjs";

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
// `bash -c`, `bash -lc`, `sh -ec`, `cmd /c`, `pwsh -Command`, `eval` : le mot cité qui
// suit est une commande.
const COMMANDES_IMBRIQUEES = /^(-[a-z]*c|\/c|-command|eval)$/;
const PREPARATION_DE_WORKTREE =
  /^node (\S*\/)?scripts\/preparer-worktree\.mjs [a-z0-9][a-z0-9-]*$/;
const SUPPRESSION_POWERSHELL = /\[(system\.)?io\.directory\]::delete/;

/** Suppression récursive écrite dans le code d'un interpréteur (`node -e …`). */
function codeInterdit(scrutes) {
  if (!scrutes.some((mot) => INTERPRETEURS.has(nomDeCommande(mot))))
    return null;
  return suppressionParLeCode(scrutes.join(" "));
}

function analyserVariante(sousCommande, variante, dossier) {
  const lireTous = (mots) => mots.map((mot) => variante.transformer(mot.texte));
  const valeurs = lireTous(sousCommande.mots);
  const cibles = lireTous(sousCommande.cibles);
  const exemptes = positionsDesTextes(valeurs);
  const motif = positionDuMotif(valeurs);
  const scrutes = valeurs.filter((_, i) => !exemptes.has(i) && i !== motif);
  const mention = MENTIONS.has(premierNom(valeurs));
  const chemins = variante.chemins && !mention;
  return (
    secretInterdit({ valeurs, scrutes, cibles, motif }) ??
    (mention ? null : contournementInterdit(scrutes)) ??
    (mention ? null : gitInterdit(scrutes, dossier)) ??
    (chemins ? suppressionInterdite(scrutes, sousCommande.tube) : null) ??
    (chemins ? codeInterdit(scrutes) : null) ??
    ecritureParCommande(scrutes, cibles)
  );
}

/** Une commande passée en texte à `bash -lc`, `cmd /c`, `eval`… est analysée aussi. */
function imbriqueeInterdite({ mots }, dossier) {
  const imbriquee = mots.find(
    (mot, i) =>
      mot.cite && i > 0 && COMMANDES_IMBRIQUEES.test(mots[i - 1].texte),
  );
  return imbriquee ? commandeInterdite(imbriquee.texte, dossier) : null;
}

function sousCommandeInterdite(sousCommande, dossier) {
  for (const variante of VARIANTES) {
    const raison = analyserVariante(sousCommande, variante, dossier);
    if (raison) return raison;
  }
  return imbriqueeInterdite(sousCommande, dossier);
}

/** Refus visibles seulement sur la commande entière (PowerShell). */
function refusGlobal(commande, normalisee) {
  const contournement = contournementGlobal(commande);
  if (contournement) return contournement;
  const sansGuillemets = normalisee.replace(/["']/g, "");
  return SUPPRESSION_POWERSHELL.test(sansGuillemets)
    ? suppressionParLeCode(sansGuillemets)
    : null;
}

/**
 * Raison du refus de la commande lancée dans `dossier` (le `cwd` de l'appel d'outil),
 * ou null si elle est permise.
 */
export function commandeInterdite(commandeBrute, dossier = null) {
  const commande = sansMessageEnHeredoc(commandeBrute);
  const normalisee = commande.trim().toLowerCase().replaceAll("\\", "/");
  if (PREPARATION_DE_WORKTREE.test(normalisee)) return null;
  const globale = refusGlobal(commande, normalisee);
  if (globale) return globale;
  let courant = dossier;
  for (const sousCommande of decouper(commande)) {
    const mots = sousCommande.mots.map((mot) => mot.texte);
    courant = courant ? dossierApres(courant, mots) : courant;
    const raison = sousCommandeInterdite(sousCommande, courant);
    if (raison) return raison;
  }
  return null;
}
