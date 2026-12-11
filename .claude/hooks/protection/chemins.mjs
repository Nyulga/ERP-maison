// Chemins que l'agent ne modifie pas et secrets qu'il ne lit pas (ADR 012, 013, 014).
// Toutes les comparaisons se font en minuscules (Windows ignore la casse : `BIOME.JSON`
// est `biome.json`), par nom de fichier ou de dossier, jamais en sous-chaîne, et sur un
// chemin normalisé : `..` résolu, flux Windows (`::$DATA`) et points finaux retirés.

const FICHIERS_PROTEGES = new Set([
  "pnpm-lock.yaml",
  "package.json",
  "pnpm-workspace.yaml",
  ".npmrc",
  ".jscpd.json",
  "commitlint.config.mjs",
  ".gitignore",
  ".gitattributes",
  ".gitleaks.toml",
  ".gitleaksignore",
  "claude.md",
  "agents.md",
]);
// Une configuration de contrôle se remplace par une voisine (`next.config.js` à côté du
// `.ts`, `.dependency-cruiser.json` à côté du `.cjs`) : toutes ses formes sont protégées.
const NOMS_PROTEGES = [
  /^\.dependency-cruiser\./,
  /^(next|vitest|playwright|drizzle)\.config\./,
  /^biome\.json/,
  /^tsconfig.*\.json$/,
];
const DOSSIERS_PROTEGES = new Set([".git", ".husky", "drizzle", ".github"]);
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
const LECTEUR = /^[a-z]:$/;

/**
 * Nom tel que Windows le lit : sans flux (`biome.json::$DATA`, `biome.json:x`) ni
 * points ou espaces finaux (`biome.json.`). Le premier segment garde sa lettre de
 * lecteur (`c:`).
 */
function nomWindows(segment, position) {
  if (position === 0 && LECTEUR.test(segment)) return segment;
  const sansFlux = segment.split(":")[0];
  if (sansFlux === "." || sansFlux === "..") return sansFlux;
  return sansFlux.replace(/[. ]+$/, "") || sansFlux;
}

/**
 * Segments d'un chemin, en minuscules, séparateurs Windows compris, `..` résolu :
 * `.claude/x/../settings.json` donne `.claude/settings.json`. Un `..` qui remonte
 * au-dessus du point de départ reste en tête.
 */
export const segmentsDe = (chemin) =>
  String(chemin)
    .trim()
    .toLowerCase()
    .replaceAll("\\", "/")
    .split("/")
    .filter((segment) => segment !== "")
    .map(nomWindows)
    .reduce((pile, segment) => {
      if (segment === "" || segment === ".") return pile;
      const remonte =
        segment === ".." && pile.length > 0 && pile.at(-1) !== "..";
      if (remonte) pile.pop();
      else pile.push(segment);
      return pile;
    }, []);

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

const nomProtege = (nom) =>
  FICHIERS_PROTEGES.has(nom) || NOMS_PROTEGES.some((motif) => motif.test(nom));

/** Raison du refus d'écrire dans ce chemin, ou null s'il est modifiable. */
export function ecritureInterdite(chemin) {
  const segments = segmentsDe(chemin);
  const nom = segments.at(-1) ?? "";
  if (CITE_UN_ENV.test(`/${nom}`)) return `${nom} : secret .env* protégé`;
  if (nomProtege(nom)) return `${nom} : garde-fou protégé`;
  if (segments.some((segment) => DOSSIERS_PROTEGES.has(segment))) {
    return `${chemin} : dossier protégé (.git, .husky, drizzle, .github)`;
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
