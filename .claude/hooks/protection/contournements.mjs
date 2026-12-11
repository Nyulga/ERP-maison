// Contournements des hooks git et des migrations (ADR 012, ADR 013) : `--no-verify` et
// ses abréviations, `HUSKY=0` sous toutes ses formes, `core.hooksPath` (sauf en
// lecture : `git config --get`), `GIT_CONFIG_*`, `drizzle-kit push`.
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

/** Vrai si la commande git lit seulement sa configuration (`git config --get …`). */
function lectureDeConfiguration(valeurs) {
  const git = argumentsGit(valeurs);
  if (git?.action !== "config") return null;
  return git.options.some((option) => LECTURES_DE_CONFIG.test(option))
    ? git.position
    : null;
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
