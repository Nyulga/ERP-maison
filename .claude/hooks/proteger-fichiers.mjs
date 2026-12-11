// Hook PreToolUse de Claude Code (ADR 012, 013 et 014, couches 3 et 3 bis) : refuse à
// l'agent d'écrire dans les fichiers qui portent les garde-fous, de lire les secrets
// `.env*` et de lancer une commande destructrice ou qui contourne les hooks git. Il lit
// l'appel d'outil en JSON sur l'entrée standard ; un refus sort en code 2 avec une
// raison qui commence par « Blocked: ». Garde-fou contre l'erreur, pas un mur : le mur
// est la CI et la protection de branche (ADR 013).
import { readFileSync } from "node:fs";
import { ecritureInterdite, lectureInterdite } from "./protection/chemins.mjs";
import { commandeInterdite } from "./protection/commandes.mjs";

const OUTILS_D_ECRITURE = new Set(["Edit", "Write", "NotebookEdit"]);

// Grep respecte `.gitignore` (ADR 014) : chercher depuis la racine ne lit pas
// `.env.local`. Seuls un chemin ou un `glob` qui visent un `.env*` sont refusés.
function analyser({ tool_name: outil, tool_input: entree = {}, cwd }) {
  if (OUTILS_D_ECRITURE.has(outil)) {
    return ecritureInterdite(entree.file_path ?? entree.notebook_path ?? "");
  }
  if (outil === "Read") return lectureInterdite([entree.file_path]);
  if (outil === "Grep") return lectureInterdite([entree.path, entree.glob]);
  if (outil === "Glob") return lectureInterdite([entree.path, entree.pattern]);
  if (outil === "Bash" || outil === "PowerShell") {
    if (typeof entree.command !== "string") return "commande illisible";
    return commandeInterdite(
      entree.command,
      cwd ?? process.env.CLAUDE_PROJECT_DIR ?? process.cwd(),
    );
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
