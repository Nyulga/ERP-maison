// Hook PreToolUse de Claude Code (ADR 012, couches 3 et 3 bis) : refuse à l'agent
// d'écrire dans les fichiers qui portent les garde-fous, de lire les secrets `.env*`
// et de lancer une commande destructrice ou qui contourne les hooks git. Il lit l'appel
// d'outil en JSON sur l'entrée standard ; un refus sort en code 2 avec une raison qui
// commence par « Blocked: ». Les chemins sont comparés par nom de fichier ou de
// dossier, jamais en sous-chaîne.
import { readFileSync } from "node:fs";

const FICHIERS_PROTEGES = new Set([
  "pnpm-lock.yaml",
  "biome.json",
  ".dependency-cruiser.cjs",
  ".jscpd.json",
  "commitlint.config.mjs",
  "tsconfig.json",
]);
const DOSSIERS_PROTEGES = new Set([".git", ".husky", "drizzle"]);
const SUITES_PROTEGEES = [
  [".claude", "settings.json"],
  [".claude", "hooks"],
  ["scripts", "verifier-desactivations.mjs"],
];
// `.env`, `.env.local`, `*.env*` en tête de nom… mais pas `.env.example` ni `process.env`.
const CITE_UN_ENV = /(^|[\s/\\'"=:<>(|;&{,*])\.env(?!\.example(?![\w.-]))/;
// Seule copie de secret admise : `cp .env.local .worktrees/<id>/` (création d'un worktree).
const COPIE_ADMISE =
  /^ cp (\S*\/)?\.env\.local (\S*\/)?\.worktrees\/[^/\s]+\/?(\.env\.local)?$/;
const CONTOURNEMENTS = [
  [/--no-verify/, "--no-verify contourne les hooks git"],
  [/\bHUSKY\s*=\s*["']?0/, "HUSKY=0 désactive les hooks git"],
  [/core\.hookspath/i, "core.hooksPath détourne les hooks git"],
  [
    /\bdrizzle-kit\b[^;&|\n]*\bpush\b/,
    "drizzle-kit push : passer par une migration",
  ],
  [
    /\bgit\b[^;&|\n]*\breset\b[^;&|\n]*--hard\b/,
    "git reset --hard efface le travail",
  ],
];
// Un mot (guillemets compris) ou un séparateur de sous-commandes (`;`, `&&`, `|`, `$(`…).
const MORCEAU = /((?:"[^"]*"|'[^']*'|[^\s"'<>;&|()\x60])+)|([;&|\n()\x60])/g;
const COMMANDES_IMBRIQUEES = new Set(["-c", "/c", "-command", "eval"]);
const SUPPRESSIONS = new Set([
  "rm",
  "remove-item",
  "ri",
  "del",
  "erase",
  "rd",
  "rmdir",
]);
const FORCE = /^(--force(-with-lease|-if-includes)?(=.*)?|--mirror|\+.*)$/;
const VERS_MAIN = /^(\+?[^:]*:)?\+?(refs\/heads\/)?main$/;

const segmentsDe = (chemin) =>
  String(chemin)
    .replaceAll("\\", "/")
    .split("/")
    .filter((segment) => segment !== "" && segment !== ".");

const contientLaSuite = (segments, [parent, enfant]) =>
  segments.some(
    (segment, i) => segment === parent && segments[i + 1] === enfant,
  );

function ecritureInterdite(chemin) {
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

function lectureInterdite(chemins) {
  const cite = chemins.find(
    (chemin) => chemin && CITE_UN_ENV.test(`/${chemin}`),
  );
  return cite ? `${cite} : les secrets .env* ne se lisent pas` : null;
}

/** Découpe une commande en sous-commandes, chacune en mots, en respectant les guillemets. */
function decouper(commande) {
  const sousCommandes = [{ texte: "", mots: [] }];
  for (const [, mot, separateur] of commande.matchAll(MORCEAU)) {
    if (separateur) {
      sousCommandes.push({ texte: "", mots: [] });
      continue;
    }
    const courante = sousCommandes.at(-1);
    courante.texte += ` ${mot}`;
    courante.mots.push({
      valeur: mot.replace(/["']/g, ""),
      cite: /["']/.test(mot),
    });
  }
  return sousCommandes.filter((sousCommande) => sousCommande.mots.length > 0);
}

const nomDeCommande = (mot) =>
  (segmentsDe(mot).at(-1) ?? "").toLowerCase().replace(/[.]exe$/, "");

/** Lettres d'un groupe d'options courtes (`-rf` donne `rf`), sinon une chaîne vide. */
const optionsCourtes = (mot) => (/^-[a-zA-Z]+$/.test(mot) ? mot.slice(1) : "");

/** L'action git (`commit`, `push`…) et ses options, après les options globales (`-C`). */
function argumentsGit(mots) {
  const debut = mots.findIndex((mot) => nomDeCommande(mot) === "git");
  if (debut < 0) return null;
  const avecValeur = ["-C", "-c", "--git-dir", "--work-tree", "--namespace"];
  let i = debut + 1;
  while (i < mots.length && mots[i].startsWith("-")) {
    i += avecValeur.includes(mots[i]) ? 2 : 1;
  }
  return { action: mots[i], options: mots.slice(i + 1) };
}

function commitInterdit(options) {
  for (const option of options) {
    for (const lettre of optionsCourtes(option)) {
      if (lettre === "n") return "git commit -n contourne les hooks git";
      if ("mFCcSt".includes(lettre)) break;
    }
  }
  return null;
}

function pushInterdit(options) {
  const force = options.find(
    (option) => FORCE.test(option) || optionsCourtes(option).includes("f"),
  );
  if (force) return `push forcé (${force}) interdit`;
  const versMain = options.find(
    (option) => !option.startsWith("-") && VERS_MAIN.test(option),
  );
  if (!versMain) return null;
  return `push vers main (${versMain}) : main ne s'atteint que par pull request`;
}

function gitInterdit(mots) {
  const git = argumentsGit(mots);
  if (git?.action === "commit") return commitInterdit(git.options);
  if (git?.action === "push") return pushInterdit(git.options);
  return null;
}

/** Vrai si les options de la commande `nom` demandent une suppression récursive. */
function suppressionRecursive(nom, options) {
  const lettres = options.map(optionsCourtes).join("");
  const posix =
    nom === "rm" &&
    (/[rR]/.test(lettres) || options.includes("--recursive")) &&
    (lettres.includes("f") || options.includes("--force"));
  const powershell = options.some(
    (option) => /^-rec/i.test(option) || (nom !== "rm" && /^-r$/i.test(option)),
  );
  const cmd =
    (nom === "rd" || nom === "rmdir") &&
    options.some((option) => /^\/s$/i.test(option));
  return posix || powershell || cmd;
}

const dansLesWorktrees = (cible) => {
  const segments = segmentsDe(cible);
  const position = segments.indexOf(".worktrees");
  return (
    position >= 0 && position < segments.length - 1 && !segments.includes("..")
  );
};

function suppressionInterdite(mots) {
  const debut = mots.findIndex((mot) => SUPPRESSIONS.has(nomDeCommande(mot)));
  if (debut < 0) return null;
  const suite = mots.slice(debut + 1);
  if (!suppressionRecursive(nomDeCommande(mots[debut]), suite)) return null;
  const cibles = suite.filter((mot) => !/^(-|\/[a-zA-Z]$)/.test(mot));
  const horsWorktrees = cibles.find((cible) => !dansLesWorktrees(cible));
  if (horsWorktrees === undefined) return null;
  return `suppression récursive hors de .worktrees/ (${horsWorktrees}) interdite`;
}

function citeUnSecret(texte) {
  const normalise = texte.replaceAll("\\", "/");
  if (COPIE_ADMISE.test(normalise) && !normalise.includes("..")) return false;
  return CITE_UN_ENV.test(texte);
}

function sousCommandeInterdite({ texte, mots }) {
  const valeurs = mots.map((mot) => mot.valeur);
  const raison = gitInterdit(valeurs) ?? suppressionInterdite(valeurs);
  if (raison) return raison;
  if (citeUnSecret(texte)) {
    return "la commande cite un secret .env* (seuls .env.example et cp .env.local .worktrees/<id>/ sont admis)";
  }
  const imbriquee = mots.find(
    (mot, i) =>
      mot.cite &&
      i > 0 &&
      COMMANDES_IMBRIQUEES.has(mots[i - 1].valeur.toLowerCase()),
  );
  return imbriquee ? commandeInterdite(imbriquee.valeur) : null;
}

function commandeInterdite(commande) {
  const contournement = CONTOURNEMENTS.find(([motif]) => motif.test(commande));
  if (contournement) return contournement[1];
  for (const sousCommande of decouper(commande)) {
    const raison = sousCommandeInterdite(sousCommande);
    if (raison) return raison;
  }
  return null;
}

function analyser({ tool_name: outil, tool_input: entree = {} }) {
  if (["Edit", "Write", "NotebookEdit"].includes(outil)) {
    return ecritureInterdite(entree.file_path ?? entree.notebook_path ?? "");
  }
  if (outil === "Read") return lectureInterdite([entree.file_path]);
  if (outil === "Grep") return lectureInterdite([entree.path, entree.glob]);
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
