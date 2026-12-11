// Contrôle de `pnpm verifier` que ni Biome ni dependency-cruiser ne font : il refuse
// toute désactivation d'une règle dans tout fichier de code suivi (quelle que soit la
// casse), l'exception de gitleaks dans tout fichier suivi, un test sauté sous quelque
// forme que ce soit, toute mention de `process` ou de `.env` dans `src/` hors de
// `src/core/env.ts`, tout fichier ou dossier au nom fourre-tout, anglais ou français,
// et deux configurations concurrentes d'un même outil à la racine (règle de zone
// `principes`, ADR 010, 012, 013 et 014). Sort en code 1 après avoir listé les écarts.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const DOSSIERS_CONTROLES = ["src", "e2e", "scripts"];
const EXTENSIONS_DE_CODE = /[.](ts|tsx|js|jsx|mjs|cjs|mts|cts)$/;
const FICHIER_DE_TEST = /[.](test|spec)[.][a-z]+$/;
const LECTEUR_UNIQUE_DE_L_ENVIRONNEMENT = "src/core/env.ts";

// Les marqueurs sont assemblés ici pour que ce fichier ne se signale pas lui-même.
const assembler = (paires, format, drapeaux = "") =>
  new RegExp(paires.map(([a, b]) => format(a, b)).join("|"), drapeaux);
const accoler = (debut, fin) => `${debut}${fin}`;

// TypeScript et Biome lisent leurs marqueurs sans tenir compte de la casse : ici aussi.
const MARQUEURS_DE_DESACTIVATION = assembler(
  [
    ["biome", "ignore"],
    ["@ts", "ignore"],
    ["@ts", "expect-error"],
    ["@ts", "nocheck"],
  ],
  (prefixe, suffixe) => `${prefixe}-${suffixe}`,
  "i",
);
// Le commentaire qui fait taire gitleaks sur une ligne, dans tout fichier suivi.
const EXCEPTION_DE_GITLEAKS = assembler(
  [["gitleaks\\s*:\\s*", "allow"]],
  accoler,
  "i",
);
// `it.skip`, `ctx.skip()`, `const s = it.skip`, `it["skip"]`, `it.skipIf(…)`,
// `test.runIf(…)`, `it.todo(…)`, `it.fails(…)`, les options `{ skip: true }`,
// `{ fails: true }`, `{ todo: true }`, et `skip()` déstructuré : un test qui ne
// s'exécute pas, ou dont l'échec passe pour une réussite.
const TESTS_NEUTRALISES = assembler(
  [
    ["[.]", "skip"],
    ["\\[\\s*[\"'`]", "skip"],
    ["[.]run", "If\\s*\\("],
    ["[.]to", "do\\s*\\("],
    ["[.]fa", "ils\\s*\\("],
    ["\\b(sk", "ip|fails|todo)\\s*:\\s*(?!false\\b)"],
    ["\\bsk", "ip\\s*\\("],
  ],
  accoler,
);
// Toute mention de l'identifiant `process` (`const { env } = process`,
// `globalThis["process"]`, `require("node:process")`) et de la chaîne `.env`.
const LECTURE_DE_L_ENVIRONNEMENT = assembler(
  [
    ["\\bpro", "cess\\b"],
    ["[.]e", "nv\\b"],
  ],
  accoler,
);
const NOMS_INTERDITS = new Set([
  "util",
  "utils",
  "utility",
  "utilities",
  "helper",
  "helpers",
  "common",
  "misc",
  "shared",
  "outil",
  "outils",
  "commun",
  "communs",
  "divers",
  "partage",
  "aide",
  "aides",
]);
// Un outil lit la première configuration qu'il trouve : une seconde, posée à côté,
// remplacerait la première sans que personne ne le voie.
const CONFIGURATIONS = [
  ["dependency-cruiser", /^\.dependency-cruiser\./],
  ["Next.js", /^next\.config\./],
  ["Vitest", /^vitest\.config\./],
  ["Playwright", /^playwright\.config\./],
  ["Drizzle", /^drizzle\.config\./],
  ["Biome", /^biome\.jsonc?$/],
  ["commitlint", /^(commitlint\.config\.|\.commitlintrc)/],
];

/** Fichiers suivis ou nouveaux (hors .gitignore), présents sur le disque. */
function listerFichiers() {
  const sortie = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8" },
  );
  return [...new Set(sortie.split("\n").filter(Boolean))].filter((chemin) =>
    existsSync(chemin),
  );
}

/**
 * Tout fichier de code suivi, où qu'il soit (`docker/`, `drizzle/`…), plus tout fichier
 * d'un dossier contrôlé ou de la racine (pour les noms interdits).
 */
function estControle(chemin) {
  const premier = chemin.split("/")[0];
  return (
    EXTENSIONS_DE_CODE.test(chemin) ||
    !chemin.includes("/") ||
    DOSSIERS_CONTROLES.includes(premier)
  );
}

/** Lignes du fichier qui correspondent au motif, au format `chemin:ligne`. */
function trouverLignes(chemin, motif) {
  const contenu = readFileSync(chemin, "utf8");
  if (contenu.includes("\0")) return [];
  return contenu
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

/** Mot sans accent ni numéro final : `partagé2` donne `partage`. */
const motNu = (mot) =>
  mot.normalize("NFD").replace(/\p{M}/gu, "").replace(/\d+$/, "");

/**
 * Vrai si un dossier ou le nom du fichier contient un mot fourre-tout, seul, en préfixe,
 * en suffixe, numéroté ou entre parenthèses : `utils/`, `utils-dates/`,
 * `date-helpers.ts`, `dateUtils.ts`, `outils2.ts`, `(commun)/`.
 */
function porteUnNomInterdit(chemin) {
  return chemin.split("/").some((segment) =>
    segment
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .toLowerCase()
      .split(/[-_.()[\]]/)
      .some((mot) => NOMS_INTERDITS.has(motNu(mot))),
  );
}

/** Outils qui ont plus d'une configuration à la racine, au format `outil : a, b`. */
function configurationsConcurrentes() {
  const racine = readdirSync(".");
  return CONFIGURATIONS.flatMap(([outil, motif]) => {
    const trouvees = racine.filter((nom) => motif.test(nom));
    return trouvees.length > 1 ? [`${outil} : ${trouvees.join(", ")}`] : [];
  });
}

const fichiers = listerFichiers();
const controles = fichiers.filter(estControle);
const ecarts = [
  [
    "Désactivation de règle interdite",
    controles.flatMap(trouverDesactivations),
  ],
  [
    "Exception de gitleaks interdite",
    fichiers.flatMap((chemin) => trouverLignes(chemin, EXCEPTION_DE_GITLEAKS)),
  ],
  [
    "Test sauté ou inversé interdit",
    controles.flatMap(trouverTestsNeutralises),
  ],
  [
    `Mention de process ou de .env hors de ${LECTEUR_UNIQUE_DE_L_ENVIRONNEMENT}`,
    controles.flatMap(trouverLecturesDeLEnvironnement),
  ],
  [
    "Nom de fichier ou de dossier interdit",
    controles.filter(porteUnNomInterdit),
  ],
  ["Configurations concurrentes", configurationsConcurrentes()],
];

for (const [message, positions] of ecarts) {
  for (const position of positions) console.error(`${message} : ${position}`);
}
if (ecarts.some(([, positions]) => positions.length > 0)) process.exit(1);
console.log(
  "Aucune désactivation de règle, aucune exception de gitleaks, aucun test sauté, " +
    "aucune mention de process ni de .env hors de src/core/env.ts, aucun nom interdit, " +
    "aucune configuration concurrente.",
);
