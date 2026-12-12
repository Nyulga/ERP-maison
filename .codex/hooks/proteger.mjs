import { lstatSync } from "node:fs";
import { isAbsolute, join, relative, sep } from "node:path";
import {
  ecritureInterdite,
  lectureInterdite,
  segmentsDe,
} from "../../.claude/hooks/protection/chemins.mjs";
import { commandeInterdite } from "../../.claude/hooks/protection/commandes.mjs";
import { resoudre } from "../../.claude/hooks/protection/etat-du-depot.mjs";

function refuser(raison) {
  if (raison) throw new Error(raison);
}

function cheminLocal(racine, cible) {
  const nom = relative(racine, cible);
  if (isAbsolute(nom) || nom.split(sep)[0] === "..") {
    throw new Error("chemin hors du dépôt");
  }
  return nom;
}

function verifierLiens(racine, nom) {
  let courant = racine;
  for (const partie of nom.split(sep)) {
    courant = join(courant, partie);
    const info = lstatSync(courant, { throwIfNoEntry: false });
    if (info?.isSymbolicLink() || (info?.isFile() && info.nlink > 1)) {
      throw new Error("écriture à travers un lien refusée");
    }
  }
}

function verifierChemin(racine, cible) {
  const nom = cheminLocal(racine, cible);
  if (!nom || nom.includes(":")) throw new Error("chemin non valide");
  refuser(ecritureInterdite(nom));
  const parties = segmentsDe(nom);
  if (
    parties.some((p) => [".claude", ".codex", "agents.local.md"].includes(p))
  ) {
    throw new Error("configuration de l’agent protégée");
  }
  verifierLiens(racine, nom);
}

const ENTETE = /^\*\*\* (Add File|Update File|Delete File|Move to): (.+)$/;

function chemins(commande) {
  const lignes = commande.trim().split(/\r?\n/);
  if (
    lignes.shift() !== "*** Begin Patch" ||
    lignes.pop() !== "*** End Patch"
  ) {
    throw new Error("patch illisible");
  }
  const liste = [];
  for (const ligne of lignes) {
    if (!ligne.startsWith("*** ") || ligne === "*** End of File") continue;
    const match = ENTETE.exec(ligne);
    if (!match || !match[2].trim())
      throw new Error("chemin de patch illisible");
    liste.push({ action: match[1], nom: match[2].trim() });
  }
  if (!liste.length) throw new Error("patch sans fichier");
  return liste;
}

export function fichiersDuPatch({ cwd, tool_input }, racine) {
  cheminLocal(racine, cwd);
  const cibles = new Set();
  for (const { action, nom } of chemins(tool_input.command)) {
    const cible = resoudre(cwd, nom);
    verifierChemin(racine, cible);
    if (action !== "Delete File") cibles.add(cible);
  }
  return cibles;
}

// Le moteur partagé connaît déjà les écritures vers .husky, y compris les
// redirections et commandes imbriquées. On lui présente aussi les cibles Codex
// et Claude comme des chemins protégés, sans jamais exécuter la commande.
function verifierCommande(commande, dossier) {
  refuser(commandeInterdite(commande, dossier));
  const copie = commande.replace(
    /(^|[\s/\\'"=(])(?:\.claude|\.codex|agents\.local\.md)(?=$|[\s/\\'";:|&)])/gi,
    "$1.husky",
  );
  if (copie !== commande) refuser(commandeInterdite(copie, dossier));
}

export function controler(appel, racine) {
  const { tool_name: outil, tool_input: entree, cwd } = appel;
  if (!isAbsolute(cwd)) throw new Error("répertoire de travail illisible");
  if (outil === "apply_patch") return fichiersDuPatch(appel, racine);
  if (outil === "view_image" && typeof entree.path === "string") {
    refuser(lectureInterdite([entree.path]));
    return;
  }
  if (
    outil !== "Bash" ||
    typeof entree.command !== "string" ||
    !entree.command.trim()
  ) {
    throw new Error("appel d’outil illisible");
  }
  verifierCommande(entree.command, resoudre(cwd, entree.workdir ?? "."));
}
