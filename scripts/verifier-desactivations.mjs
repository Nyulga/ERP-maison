// Contrôle de `pnpm verifier` que ni Biome ni dependency-cruiser ne font : il refuse
// toute désactivation d'une règle (code et configuration à la racine), un test sauté
// sous condition, une lecture de l'environnement hors de `src/core/env.ts` et tout
// fichier ou dossier au nom fourre-tout (règle de zone `principes`, ADR 010 et 012).
// Sort en code 1 après avoir listé tous les écarts.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const DOSSIERS_CONTROLES = ["src", "e2e", "scripts"];
const EXTENSIONS_DE_CODE = /[.](ts|tsx|js|jsx|mjs|cjs|mts|cts)$/;
const FICHIER_DE_TEST = /[.](test|spec)[.][a-z]+$/;
const LECTEUR_UNIQUE_DE_L_ENVIRONNEMENT = "src/core/env.ts";

// Les marqueurs sont assemblés ici pour que ce fichier ne se signale pas lui-même.
const assembler = (paires, format) =>
  new RegExp(paires.map(([a, b]) => format(a, b)).join("|"));

const MARQUEURS_DE_DESACTIVATION = assembler(
  [
    ["biome", "ignore"],
    ["@ts", "ignore"],
    ["@ts", "expect-error"],
    ["@ts", "nocheck"],
  ],
  (prefixe, suffixe) => `${prefixe}-${suffixe}`,
);
// `it.skipIf(…)`, `test.runIf(…)`, `it.todo(…)`, `it.fails(…)` : un test qui ne
// s'exécute pas, ou dont l'échec passe pour une réussite.
const TESTS_NEUTRALISES = assembler(
  [
    ["skip", "If"],
    ["run", "If"],
    ["to", "do"],
    ["fa", "ils"],
  ],
  (debut, fin) => `[.]${debut}${fin}\\s*\\(`,
);
const LECTURE_DE_L_ENVIRONNEMENT = assembler(
  [
    ["process", "\\s*[.]\\s*env\\b"],
    ["process", "\\s*\\[\\s*[\"'`]env"],
    ["from\\s*[\"'](node:)?", "process[\"']"],
  ],
  (debut, fin) => `\\b${debut}${fin}`,
);
const NOMS_INTERDITS = new Set([
  "util",
  "utils",
  "helper",
  "helpers",
  "common",
  "misc",
  "shared",
]);

/** Fichiers suivis ou nouveaux (hors .gitignore), présents sur le disque. */
function listerFichiers() {
  const sortie = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8" },
  );
  return [...new Set(sortie.split("\n").filter(Boolean))].filter(
    (chemin) => estControle(chemin) && existsSync(chemin),
  );
}

/** Un dossier contrôlé, ou un fichier à la racine (configuration des outils). */
function estControle(chemin) {
  const premier = chemin.split("/")[0];
  return !chemin.includes("/") || DOSSIERS_CONTROLES.includes(premier);
}

/** Lignes du fichier qui correspondent au motif, au format `chemin:ligne`. */
function trouverLignes(chemin, motif) {
  return readFileSync(chemin, "utf8")
    .split("\n")
    .flatMap((ligne, index) =>
      motif.test(ligne) ? [`${chemin}:${index + 1}`] : [],
    );
}

function trouverDesactivations(chemin) {
  if (!EXTENSIONS_DE_CODE.test(chemin)) return [];
  return trouverLignes(chemin, MARQUEURS_DE_DESACTIVATION);
}

function trouverTestsNeutralises(chemin) {
  if (!FICHIER_DE_TEST.test(chemin)) return [];
  return trouverLignes(chemin, TESTS_NEUTRALISES);
}

function trouverLecturesDeLEnvironnement(chemin) {
  if (!chemin.startsWith("src/") || !EXTENSIONS_DE_CODE.test(chemin)) return [];
  if (chemin === LECTEUR_UNIQUE_DE_L_ENVIRONNEMENT) return [];
  return trouverLignes(chemin, LECTURE_DE_L_ENVIRONNEMENT);
}

/**
 * Vrai si un dossier ou le nom du fichier contient un mot fourre-tout, seul, en préfixe
 * ou en suffixe : `utils/`, `utils-dates/`, `date-helpers.ts`, `dateUtils.ts`.
 */
function porteUnNomInterdit(chemin) {
  return chemin.split("/").some((segment) =>
    segment
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .toLowerCase()
      .split(/[-_.]/)
      .some((mot) => NOMS_INTERDITS.has(mot)),
  );
}

const fichiers = listerFichiers();
const ecarts = [
  ["Désactivation de règle interdite", fichiers.flatMap(trouverDesactivations)],
  ["Test sauté ou inversé interdit", fichiers.flatMap(trouverTestsNeutralises)],
  [
    `Lecture de l'environnement hors de ${LECTEUR_UNIQUE_DE_L_ENVIRONNEMENT}`,
    fichiers.flatMap(trouverLecturesDeLEnvironnement),
  ],
  [
    "Nom de fichier ou de dossier interdit",
    fichiers.filter(porteUnNomInterdit),
  ],
];

for (const [message, positions] of ecarts) {
  for (const position of positions) console.error(`${message} : ${position}`);
}
if (ecarts.some(([, positions]) => positions.length > 0)) process.exit(1);
console.log(
  "Aucune désactivation de règle, aucun test sauté, aucune lecture de " +
    "l'environnement hors de src/core/env.ts, aucun nom interdit.",
);
