// Hook PostToolUse de Claude Code (ADR 012, couche 3) : après chaque Edit ou Write,
// formate le fichier avec Biome (`biome check --write`) et, s'il reste une erreur que
// Biome ne corrige pas seul (fonction trop longue, règle enfreinte…), la renvoie à
// l'agent par `decision: "block"` pour qu'il la corrige tout de suite.
// Biome est lancé par Node directement, sans shell (ADR 013 : plus d'avertissement
// DEP0190, plus de guillemets à échapper).
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const LONGUEUR_MAXIMALE_DU_RAPPORT = 4000;

/** `/c/Users/…` (chemin de Git Bash) devient `C:/Users/…` sous Windows. */
function cheminNatif(chemin) {
  if (process.platform !== "win32") return chemin;
  return chemin.replace(/^\/([a-zA-Z])\//, (_, lecteur) => `${lecteur}:/`);
}

/** Racine du dépôt (ou du worktree) qui contient le fichier : là où vit biome.json. */
function racineDuDepot(fichier) {
  return execFileSync("git", ["rev-parse", "--show-toplevel"], {
    cwd: dirname(fichier),
    encoding: "utf8",
  }).trim();
}

/** Lance Biome sur le fichier ; les fichiers que Biome ne gère pas sont ignorés. */
function verifierAvecBiome(fichier) {
  const racine = racineDuDepot(fichier);
  const biome = join(
    racine,
    "node_modules",
    "@biomejs",
    "biome",
    "bin",
    "biome",
  );
  const resultat = spawnSync(
    process.execPath,
    [
      biome,
      "check",
      "--write",
      "--no-errors-on-unmatched",
      "--files-ignore-unknown=true",
      "--colors=off",
      fichier,
    ],
    { cwd: racine, encoding: "utf8" },
  );
  return {
    reussi: resultat.status === 0,
    rapport: `${resultat.stdout ?? ""}${resultat.stderr ?? ""}`.trim(),
  };
}

const entree = JSON.parse(readFileSync(0, "utf8"));
const fichier = cheminNatif(entree.tool_input?.file_path ?? "");
if (fichier && existsSync(fichier)) {
  const { reussi, rapport } = verifierAvecBiome(fichier);
  if (!reussi) {
    const raison =
      `Biome signale encore une erreur dans ${fichier} après formatage. ` +
      `Corrige-la :\n${rapport.slice(0, LONGUEUR_MAXIMALE_DU_RAPPORT)}`;
    process.stdout.write(JSON.stringify({ decision: "block", reason: raison }));
  }
}
