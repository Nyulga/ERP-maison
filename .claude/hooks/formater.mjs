// Hook PostToolUse de Claude Code (ADR 012, couche 3) : après chaque Edit ou Write,
// formate le fichier avec Biome (`pnpm exec biome check --write`) et, s'il reste une
// erreur que Biome ne corrige pas seul (fonction trop longue, règle enfreinte…), la
// renvoie à l'agent par `decision: "block"` pour qu'il la corrige tout de suite.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

const LONGUEUR_MAXIMALE_DU_RAPPORT = 4000;

/** Racine du dépôt (ou du worktree) qui contient le fichier : là où vit biome.json. */
function racineDuDepot(fichier) {
  return execFileSync("git", ["rev-parse", "--show-toplevel"], {
    cwd: dirname(fichier),
    encoding: "utf8",
  }).trim();
}

/** Lance Biome sur le fichier ; les fichiers que Biome ne gère pas sont ignorés. */
function verifierAvecBiome(fichier) {
  const resultat = spawnSync(
    "pnpm",
    [
      "exec",
      "biome",
      "check",
      "--write",
      "--no-errors-on-unmatched",
      "--files-ignore-unknown=true",
      "--colors=off",
      `"${fichier}"`,
    ],
    { cwd: racineDuDepot(fichier), encoding: "utf8", shell: true },
  );
  return {
    reussi: resultat.status === 0,
    rapport: `${resultat.stdout ?? ""}${resultat.stderr ?? ""}`.trim(),
  };
}

const entree = JSON.parse(readFileSync(0, "utf8"));
const fichier = entree.tool_input?.file_path;
if (fichier && existsSync(fichier)) {
  const { reussi, rapport } = verifierAvecBiome(fichier);
  if (!reussi) {
    const raison =
      `Biome signale encore une erreur dans ${fichier} après formatage. ` +
      `Corrige-la :\n${rapport.slice(0, LONGUEUR_MAXIMALE_DU_RAPPORT)}`;
    process.stdout.write(JSON.stringify({ decision: "block", reason: raison }));
  }
}
