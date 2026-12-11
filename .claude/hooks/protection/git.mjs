// Règles git du hook (ADR 012, ADR 013) : options qui contournent les hooks, push forcé
// ou vers `main`, commandes qui effacent le travail. Les mots arrivent en minuscules ;
// git accepte une option longue abrégée (`--har`, `--forc`), elles sont donc
// reconnues par leur début.
import { estUneOption, nomDeCommande, optionsCourtes } from "./decoupage.mjs";

const OPTIONS_GLOBALES_A_VALEUR = new Set([
  "-c",
  "--git-dir",
  "--work-tree",
  "--namespace",
  "--exec-path",
]);
const VERS_MAIN = /^(\+?[^:]*:)?\+?(refs\/heads\/)?main$/;
const PUSH_FORCE = /^(--for|--mi|--al|\+)/;
const TOUT_LE_DEPOT = new Set([".", "./", ":/", ":/.", "*", ":(top)"]);
const BRANCHES_JETABLES = /^(chore|feature)\//;
const OPTIONS_DE_MESSAGE = new Set(["-m", "--message"]);

/** L'action git (`commit`, `push`…), sa position et ses options. */
export function argumentsGit(valeurs) {
  const debut = valeurs.findIndex((mot) => nomDeCommande(mot) === "git");
  if (debut < 0) return null;
  let i = debut + 1;
  while (i < valeurs.length && valeurs[i].startsWith("-")) {
    i += OPTIONS_GLOBALES_A_VALEUR.has(valeurs[i]) ? 2 : 1;
  }
  return { position: i, action: valeurs[i], options: valeurs.slice(i + 1) };
}

/**
 * Positions des messages de commit (`-m "…"`, `--message=…`, `-am "…"`) : leur texte
 * n'est jamais analysé, il peut citer `git reset --hard` sans rien lancer.
 */
export function positionsDesMessages(valeurs) {
  const git = argumentsGit(valeurs);
  const positions = new Set();
  if (!git) return positions;
  for (let i = git.position + 1; i < valeurs.length; i++) {
    const mot = valeurs[i];
    if (/^(-m.|--message=)/.test(mot)) positions.add(i);
    const suivi = OPTIONS_DE_MESSAGE.has(mot) || /^-[a-z]*m$/.test(mot);
    if (suivi) positions.add(++i);
  }
  return positions;
}

function commitInterdit(options) {
  for (const option of options) {
    for (const lettre of optionsCourtes(option)) {
      if (lettre === "n") return "git commit -n contourne les hooks git";
      if ("mfct".includes(lettre)) break;
    }
  }
  return null;
}

function pushInterdit(options) {
  const force = options.find(
    (option) => PUSH_FORCE.test(option) || optionsCourtes(option).includes("f"),
  );
  if (force) return `push forcé ou de toutes les branches (${force}) interdit`;
  const versMain = options.find(
    (option) => !option.startsWith("-") && VERS_MAIN.test(option),
  );
  if (!versMain) return null;
  return `push vers main (${versMain}) : main ne s'atteint que par pull request`;
}

const toutLeDepot = (options) => options.some((o) => TOUT_LE_DEPOT.has(o));

function restoreInterdit(options) {
  if (options.some((option) => /^(--so|-s)/.test(option))) {
    return "git restore --source réécrit la copie de travail";
  }
  const indexSeul =
    options.some((option) => option.startsWith("--st")) &&
    !options.some((option) => /^(--wo|-w)/.test(option));
  if (indexSeul || !toutLeDepot(options)) return null;
  return "git restore . efface les modifications en cours";
}

function branchInterdit(options) {
  const suppression = options.some((option) =>
    /^(-[a-z]*d[a-z]*|--del)/.test(option),
  );
  if (!suppression) return null;
  const branche = options.find(
    (option) => !estUneOption(option) && !BRANCHES_JETABLES.test(option),
  );
  return branche
    ? `suppression de la branche ${branche} interdite (seules chore/* et feature/*)`
    : null;
}

const REGLES = {
  commit: commitInterdit,
  push: pushInterdit,
  reset: (options) =>
    options.some((option) => option.startsWith("--ha"))
      ? "git reset --hard efface le travail"
      : null,
  clean: () => "git clean efface les fichiers non suivis",
  checkout: (options) =>
    toutLeDepot(options)
      ? "git checkout . efface les modifications en cours"
      : null,
  restore: restoreInterdit,
  branch: branchInterdit,
  "commit-tree": () => "git commit-tree contourne les hooks git",
  "update-index": (options) =>
    options.some((option) => /^--(as|sk)/.test(option))
      ? "git update-index --assume-unchanged/--skip-worktree cache une modification aux hooks"
      : null,
};

/** Raison du refus de la commande git, ou null. */
export function gitInterdit(valeurs) {
  const git = argumentsGit(valeurs);
  const regle = git && REGLES[git.action];
  return regle ? regle(git.options) : null;
}
