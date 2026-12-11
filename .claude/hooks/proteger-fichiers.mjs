// Hook PreToolUse de Claude Code (ADR 012 et 013, couches 3 et 3 bis) : refuse à
// l'agent d'écrire dans les fichiers qui portent les garde-fous, de lire les secrets
// `.env*` et de lancer une commande destructrice ou qui contourne les hooks git. Il lit
// l'appel d'outil en JSON sur l'entrée standard ; un refus sort en code 2 avec une
// raison qui commence par « Blocked: ». Garde-fou contre l'erreur, pas un mur : le mur
// est la CI et la protection de branche (ADR 013).
import { readFileSync } from "node:fs";
import {
  ecritureInterdite,
  lectureInterdite,
  segmentsDe,
} from "./protection/chemins.mjs";
import { commandeInterdite } from "./protection/commandes.mjs";

const OUTILS_D_ECRITURE = new Set(["Edit", "Write", "NotebookEdit"]);

const memeDossier = (a, b) =>
  Boolean(a && b) && segmentsDe(a).join("/") === segmentsDe(b).join("/");

/** Un Grep sur la racine entière du projet lirait aussi `.env.local`. */
function grepInterdit({ path, glob }, racines) {
  const lecture = lectureInterdite([path, glob]);
  if (lecture) return lecture;
  if (typeof path !== "string") return null;
  const surLaRacine =
    segmentsDe(path).length === 0 ||
    racines.some((racine) => memeDossier(path, racine));
  return surLaRacine
    ? "Grep sur la racine du projet : il lirait les secrets .env*. Donner un dossier (src, docs…)"
    : null;
}

function analyser({ tool_name: outil, tool_input: entree = {}, cwd }) {
  if (OUTILS_D_ECRITURE.has(outil)) {
    return ecritureInterdite(entree.file_path ?? entree.notebook_path ?? "");
  }
  if (outil === "Read") return lectureInterdite([entree.file_path]);
  if (outil === "Grep") {
    return grepInterdit(entree, [cwd, process.env.CLAUDE_PROJECT_DIR]);
  }
  if (outil === "Glob") return lectureInterdite([entree.path, entree.pattern]);
  if (outil === "Bash" || outil === "PowerShell") {
    if (typeof entree.command !== "string") return "commande illisible";
    return commandeInterdite(entree.command);
  }
  return null;
}

let raison;
try {
  raison = analyser(JSON.parse(readFileSync(0, "utf8")));
} catch (erreur) {
  raison = `appel d'outil illisible par le hook de protection (${erreur.message})`;
}
if (raison) {
  process.stderr.write(`Blocked: ${raison}\n`);
  process.exit(2);
}
