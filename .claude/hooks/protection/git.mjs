// Règles git du hook (ADR 012, 013, 014) : options qui contournent les hooks, push forcé,
// vers `main` ou qui supprime une branche protégée, commit ou push dans un worktree
// sans hooks, commandes qui effacent le travail (`git-destructions.mjs`). Les mots
// arrivent en minuscules ; git accepte une option longue abrégée (`--har`, `--forc`),
// elles sont donc reconnues par leur début.
import { nomDeCommande, optionsCourtes } from "./decoupage.mjs";
import { hooksAbsents, resoudre } from "./etat-du-depot.mjs";
import { DESTRUCTIONS, suppressionDistante } from "./git-destructions.mjs";

const OPTIONS_GLOBALES_A_VALEUR = new Set([
  "-c",
  "-C",
  "--git-dir",
  "--work-tree",
  "--namespace",
  "--exec-path",
]);
const VERS_MAIN = /^(\+?[^:]*:)?\+?(refs\/heads\/)?main$/;
const PUSH_FORCE = /^(--for|--mi|--al|\+)/;
const OPTIONS_DE_MESSAGE = new Set(["-m", "--message"]);
const ACTIONS_QUI_LANCENT_LES_HOOKS = new Set(["commit", "push"]);

/**
 * L'action git (`commit`, `push`…), sa position, ses options et le dossier donné par
 * `git -C <dossier>` (le dernier, ou null). `-c` et `-C` se lisent pareil en
 * minuscules : un `-c` suivi d'un `=` est une configuration, sinon un dossier.
 */
export function argumentsGit(valeurs) {
  const debut = valeurs.findIndex((mot) => nomDeCommande(mot) === "git");
  if (debut < 0) return null;
  let i = debut + 1;
  let repertoire = null;
  while (i < valeurs.length && valeurs[i].startsWith("-")) {
    const valeur = valeurs[i + 1] ?? "";
    if (valeurs[i] === "-c" && !valeur.includes("=")) repertoire = valeur;
    i += OPTIONS_GLOBALES_A_VALEUR.has(valeurs[i]) ? 2 : 1;
  }
  return {
    position: i,
    action: valeurs[i],
    options: valeurs.slice(i + 1),
    repertoire,
  };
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
  if (versMain) {
    return `push vers main (${versMain}) : main ne s'atteint que par pull request`;
  }
  return suppressionDistante(options);
}

const REGLES = { ...DESTRUCTIONS, commit: commitInterdit, push: pushInterdit };

/** Un commit ou un push là où `.husky/_` manque ne passe par aucun hook. */
function sansHooks(git, dossier) {
  if (!ACTIONS_QUI_LANCENT_LES_HOOKS.has(git.action) || !dossier) return null;
  if (!hooksAbsents(dossier)) return null;
  return (
    `git ${git.action} dans un dépôt ou un worktree sans hooks (.husky/_ absent) : ` +
    "aucun contrôle ne tournerait. Amorcer d'abord, depuis le dossier principal : " +
    "node scripts/preparer-worktree.mjs <id> (il lance pnpm install)"
  );
}

/** Raison du refus de la commande git lancée dans `dossier`, ou null. */
export function gitInterdit(valeurs, dossierCourant) {
  const git = argumentsGit(valeurs);
  if (!git) return null;
  const dossier =
    dossierCourant && git.repertoire
      ? resoudre(dossierCourant, git.repertoire)
      : dossierCourant;
  const regle = REGLES[git.action];
  return regle?.(git.options, { dossier }) ?? sansHooks(git, dossier);
}
