// Chemins que l'agent ne modifie pas et secrets qu'il ne lit pas (ADR 012, ADR 013).
// Toutes les comparaisons se font en minuscules (Windows ignore la casse : `BIOME.JSON`
// est `biome.json`) et par nom de fichier ou de dossier, jamais en sous-chaîne.

const FICHIERS_PROTEGES = new Set([
  "pnpm-lock.yaml",
  "package.json",
  "biome.json",
  "biome.jsonc",
  ".dependency-cruiser.cjs",
  ".jscpd.json",
  "commitlint.config.mjs",
  "tsconfig.json",
  "vitest.config.ts",
  "playwright.config.ts",
  "next.config.ts",
  "drizzle.config.ts",
  ".gitignore",
  ".gitattributes",
  "claude.md",
  "agents.md",
]);
const DOSSIERS_PROTEGES = new Set([".git", ".husky", "drizzle"]);
// `.claude/rules/` et `AGENTS.local.md` restent modifiables : ce sont des règles du
// projet, relues par le PO, pas des contrôles.
const SUITES_PROTEGEES = [
  [".claude", "settings.json"],
  [".claude", "settings.local.json"],
  [".claude", "hooks"],
  [".claude", "agents"],
  [".claude", "commands"],
  [".claude", "skills"],
  ["scripts", "verifier-desactivations.mjs"],
  ["scripts", "preparer-worktree.mjs"],
];

// `.env`, `.env.local`… mais ni `.env.example` ni `process.env`.
const CITE_UN_ENV = /(^|[\s/\\'"=:<>(|;&{,*])\.env(?!\.example(?![\w.-]))/;
// `*.local`, `.en?.local`, `${f}nv.local` : un nom qui finit par `.local` (mais pas
// `AGENTS.local.md`, `settings.local.json` ni `~/.local/`).
const CITE_UN_LOCAL = /\.local(?![\w./-])/;
// `.en?`, `.[e]nv`, `.e*`, `.*` : un motif qui peut désigner un fichier `.env*`.
const MOTIF_EN_POINT = /(^|[\s/\\'"=:])\.[a-z]{0,3}[*?[]/;

/** Segments d'un chemin, en minuscules, séparateurs Windows compris. */
export const segmentsDe = (chemin) =>
  String(chemin)
    .trim()
    .toLowerCase()
    .replaceAll("\\", "/")
    .split("/")
    .filter((segment) => segment !== "" && segment !== ".");

const contientLaSuite = (segments, [parent, enfant]) =>
  segments.some(
    (segment, i) => segment === parent && segments[i + 1] === enfant,
  );

/** Vrai si le texte désigne, ou peut désigner par un motif, un secret `.env*`. */
export function citeUnSecret(texte) {
  const minuscules = String(texte).toLowerCase();
  return [CITE_UN_ENV, CITE_UN_LOCAL, MOTIF_EN_POINT].some((motif) =>
    motif.test(minuscules),
  );
}

/** Raison du refus d'écrire dans ce chemin, ou null s'il est modifiable. */
export function ecritureInterdite(chemin) {
  const segments = segmentsDe(chemin);
  const nom = segments.at(-1) ?? "";
  if (CITE_UN_ENV.test(`/${nom}`)) return `${nom} : secret .env* protégé`;
  if (FICHIERS_PROTEGES.has(nom)) return `${nom} : garde-fou protégé`;
  if (segments.some((segment) => DOSSIERS_PROTEGES.has(segment))) {
    return `${chemin} : dossier protégé (.git, .husky, drizzle)`;
  }
  if (SUITES_PROTEGEES.some((suite) => contientLaSuite(segments, suite))) {
    return `${chemin} : configuration des garde-fous de l'agent protégée`;
  }
  return null;
}

/** Raison du refus de lire l'un de ces chemins ou motifs, ou null. */
export function lectureInterdite(chemins) {
  const cite = chemins.find((chemin) => chemin && citeUnSecret(`/${chemin}`));
  return cite ? `${cite} : les secrets .env* ne se lisent pas` : null;
}

/** Vrai si la cible est à l'intérieur d'un dossier de `.worktrees/`. */
export function dansLesWorktrees(cible) {
  const segments = segmentsDe(cible);
  const position = segments.indexOf(".worktrees");
  return (
    position >= 0 && position < segments.length - 1 && !segments.includes("..")
  );
}
