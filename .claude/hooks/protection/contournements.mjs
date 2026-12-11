// Contournements des hooks git et des migrations (ADR 012, 013, 014) : `--no-verify` et
// ses abréviations, `HUSKY=0` sous toutes ses formes, `core.hooksPath` (sauf en
// lecture : `git config --get`, ou la clé seule), `GIT_CONFIG_*`, `drizzle-kit push`.
import { argumentsGit } from "./git.mjs";

const REGLES_PAR_MOT = [
  [/^--no-v(e(r(i(fy?)?)?)?)?(=|$)/, "--no-verify contourne les hooks git"],
  [/^(\$?env:husky|husky=)/, "HUSKY=… désactive les hooks git"],
  [
    /(^|[:$])git_config_(count|key_|value_|parameters|global|system)/,
    "GIT_CONFIG_* peut détourner les hooks git",
  ],
];
const LECTURES_DE_CONFIG = /^(--get|--list|-l$|get$|list$)/;
const PORTEES = /^--(local|global|system|worktree|show-origin|show-scope)$/;

/** `git config [--local…] <clé>` : une clé seule, sans valeur, se lit. */
function cleSeule(options) {
  const autres = options.filter((option) => !PORTEES.test(option));
  return autres.length === 1 && !autres[0].startsWith("-");
}

/**
 * Position de l'action si la commande git lit seulement sa configuration
 * (`git config --get …`, `git config core.hooksPath`), sinon null.
 */
function lectureDeConfiguration(valeurs) {
  const git = argumentsGit(valeurs);
  if (git?.action !== "config") return null;
  const lecture =
    git.options.some((option) => LECTURES_DE_CONFIG.test(option)) ||
    cleSeule(git.options);
  return lecture ? git.position : null;
}

function cheminDesHooksDetourne(valeurs) {
  const lecture = lectureDeConfiguration(valeurs);
  const detourne = valeurs.some(
    (mot, i) =>
      mot.includes("core.hookspath") && (lecture === null || i < lecture),
  );
  return detourne ? "core.hooksPath détourne les hooks git" : null;
}

function migrationPoussee(valeurs) {
  const drizzle = valeurs.findIndex((mot) => mot.endsWith("drizzle-kit"));
  if (drizzle < 0 || !valeurs.slice(drizzle).includes("push")) return null;
  return "drizzle-kit push : passer par une migration";
}

/** Raison du refus d'un contournement dans les mots d'une sous-commande, ou null. */
export function contournementInterdit(valeurs) {
  for (const [motif, raison] of REGLES_PAR_MOT) {
    if (valeurs.some((mot) => motif.test(mot))) return raison;
  }
  return cheminDesHooksDetourne(valeurs) ?? migrationPoussee(valeurs);
}

/** Contournement visible seulement sur la commande entière (PowerShell). */
export function contournementGlobal(commande) {
  const minuscules = commande.toLowerCase().replace(/["']/g, "");
  if (/setenvironmentvariable/.test(minuscules) && /husky/.test(minuscules)) {
    return "SetEnvironmentVariable(HUSKY) désactive les hooks git";
  }
  return null;
}
