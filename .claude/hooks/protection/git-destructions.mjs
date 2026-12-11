// Commandes git qui effacent du travail ou une branche (ADR 012, 013, 014). Les mots
// arrivent en minuscules ; une option longue abrégée (`--har`, `--disc`) est reconnue
// par son début. Chaque règle reçoit les options de l'action et le dossier où git
// s'exécute (`cd`, `git -C` déjà appliqués).
import { ecritureInterdite } from "./chemins.mjs";
import { estUneOption, optionsCourtes } from "./decoupage.mjs";
import { cheminAEcraser } from "./etat-du-depot.mjs";

const TOUT_LE_DEPOT = new Set([".", "./", ":/", ":/.", "*", ":(top)"]);
const BRANCHES_JETABLES = /^(chore|feature)\//;
const BRANCHES_PROTEGEES = /^(refs\/heads\/)?(dev|main)$/;

const toutLeDepot = (options) => options.some((o) => TOUT_LE_DEPOT.has(o));
const avecLaLettre = (options, lettre) =>
  options.some((option) => optionsCourtes(option).includes(lettre));
const operandes = (options) =>
  options.filter((option) => !estUneOption(option));

/** `git checkout -f`, `.`, ou `-- <chemin>` qui écraserait du travail. */
function checkoutInterdit(options, { dossier }) {
  if (
    avecLaLettre(options, "f") ||
    options.some((o) => o.startsWith("--for"))
  ) {
    return "git checkout -f efface les modifications en cours";
  }
  if (toutLeDepot(options))
    return "git checkout . efface les modifications en cours";
  const separateur = options.indexOf("--");
  if (separateur < 0) return null;
  const chemins = options.slice(separateur + 1);
  const protege = chemins.map(ecritureInterdite).find(Boolean);
  if (protege) return `git checkout réécrirait un fichier protégé — ${protege}`;
  const ecrase = chemins.find((chemin) => cheminAEcraser(dossier, chemin));
  return ecrase
    ? `git checkout -- ${ecrase} efface des modifications (dossier ou fichier modifié)`
    : null;
}

function switchInterdit(options) {
  const force =
    avecLaLettre(options, "f") ||
    options.some((o) => o.startsWith("--di") || o.startsWith("--for"));
  return force
    ? "git switch --discard-changes|-f efface les modifications en cours"
    : null;
}

/** Seul `git restore --staged` (l'index, sans `--worktree`) est permis. */
function restoreInterdit(options) {
  if (options.some((option) => /^(--so|-s)/.test(option))) {
    return "git restore --source réécrit la copie de travail";
  }
  const indexSeul =
    options.some((option) => option.startsWith("--st")) &&
    !options.some((option) => /^(--wo|-w)/.test(option));
  return indexSeul
    ? null
    : "git restore <chemin> efface les modifications en cours (seul --staged est permis)";
}

function branchInterdit(options) {
  const nommees = operandes(options);
  const suppression = options.some((option) =>
    /^(-[a-z]*d[a-z]*|--del)/.test(option),
  );
  const jetee = nommees.find((branche) => !BRANCHES_JETABLES.test(branche));
  if (suppression && jetee) {
    return `suppression de la branche ${jetee} interdite (seules chore/* et feature/*)`;
  }
  const force =
    avecLaLettre(options, "f") || options.some((o) => o.startsWith("--for"));
  const deplacee = nommees.find((branche) => BRANCHES_PROTEGEES.test(branche));
  return force && deplacee
    ? `git branch -f ${deplacee} réécrit une branche protégée`
    : null;
}

function stashInterdit(options) {
  const action = operandes(options)[0];
  return action === "clear" || action === "drop"
    ? `git stash ${action} efface du travail mis de côté`
    : null;
}

/** Règles de destruction, par action git. */
export const DESTRUCTIONS = {
  reset: (options) =>
    options.some((option) => option.startsWith("--ha"))
      ? "git reset --hard efface le travail"
      : null,
  clean: () => "git clean efface les fichiers non suivis",
  checkout: checkoutInterdit,
  switch: switchInterdit,
  restore: restoreInterdit,
  branch: branchInterdit,
  stash: stashInterdit,
  "update-ref": () => "git update-ref réécrit une branche sans contrôle",
  "commit-tree": () => "git commit-tree contourne les hooks git",
  "update-index": (options) =>
    options.some((option) => /^--(as|sk)/.test(option))
      ? "git update-index --assume-unchanged/--skip-worktree cache une modification aux hooks"
      : null,
};

/** `git push --delete dev|main` ou `:dev`, `:main` : supprime une branche protégée. */
export function suppressionDistante(options) {
  const suppression = options.some((option) => /^(-d$|--de)/.test(option));
  const visee = operandes(options).find((option) => {
    const [source, destination] = option.split(":");
    return option.includes(":")
      ? source.replace(/^\+/, "") === "" && BRANCHES_PROTEGEES.test(destination)
      : suppression && BRANCHES_PROTEGEES.test(option);
  });
  return visee ? `suppression de la branche distante ${visee} interdite` : null;
}
