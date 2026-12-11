// Contrôle de `pnpm verifier` que ni Biome ni dependency-cruiser ne font : il refuse
// toute désactivation d'une règle dans le code et tout fichier ou dossier au nom
// fourre-tout (règle de zone `principes`, ADR 010). Sort en code 1 au premier écart.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const DOSSIERS_CONTROLES = ["src", "e2e", "scripts"];
const EXTENSIONS_DE_CODE = /[.](ts|tsx|js|mjs|cjs)$/;

// Les marqueurs sont assemblés ici pour que ce fichier ne se signale pas lui-même.
const MARQUEURS_DE_DESACTIVATION = new RegExp(
  [
    ["biome", "ignore"],
    ["@ts", "ignore"],
    ["@ts", "expect-error"],
    ["@ts", "nocheck"],
  ]
    .map(([prefixe, suffixe]) => `${prefixe}-${suffixe}`)
    .join("|"),
);
const NOMS_INTERDITS = new Set(["utils", "helpers", "common", "misc"]);

/** Fichiers suivis ou nouveaux (hors .gitignore) des dossiers contrôlés. */
function listerFichiers() {
  const sortie = execFileSync(
    "git",
    [
      "ls-files",
      "--cached",
      "--others",
      "--exclude-standard",
      "--",
      ...DOSSIERS_CONTROLES,
    ],
    { encoding: "utf8" },
  );
  return sortie.split("\n").filter(Boolean);
}

/** Lignes du fichier qui désactivent une règle, au format `chemin:ligne`. */
function trouverDesactivations(chemin) {
  if (!EXTENSIONS_DE_CODE.test(chemin)) return [];
  return readFileSync(chemin, "utf8")
    .split("\n")
    .flatMap((ligne, index) =>
      MARQUEURS_DE_DESACTIVATION.test(ligne) ? [`${chemin}:${index + 1}`] : [],
    );
}

/** Vrai si un dossier ou le nom du fichier (avant son premier point) est fourre-tout. */
function porteUnNomInterdit(chemin) {
  return chemin
    .split("/")
    .some((segment) => NOMS_INTERDITS.has(segment.split(".")[0].toLowerCase()));
}

const fichiers = listerFichiers();
const desactivations = fichiers.flatMap(trouverDesactivations);
const nomsInterdits = fichiers.filter(porteUnNomInterdit);

for (const position of desactivations) {
  console.error(`Désactivation de règle interdite : ${position}`);
}
for (const chemin of nomsInterdits) {
  console.error(`Nom de fichier ou de dossier interdit : ${chemin}`);
}
if (desactivations.length > 0 || nomsInterdits.length > 0) process.exit(1);
console.log("Aucune désactivation de règle, aucun nom interdit.");
