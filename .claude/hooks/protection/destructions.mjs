// Suppressions récursives (ADR 012, ADR 013) : `rm -r` (avec ou sans `-f`),
// `Remove-Item -Re…`, `rmdir /s`, `del /s` hors de `.worktrees/`, et `find … -delete`.
import { dansLesWorktrees } from "./chemins.mjs";
import { estUneOption, nomDeCommande, optionsCourtes } from "./decoupage.mjs";

const SUPPRESSIONS = new Set([
  "rm",
  "remove-item",
  "ri",
  "del",
  "erase",
  "rd",
  "rmdir",
]);
const RECURSIF_POWERSHELL = /^-r(e(c(u(r(s(e)?)?)?)?)?)?$/;
const RECURSIF_CMD = new Set(["rd", "rmdir", "del", "erase"]);

/** Vrai si les options de la commande `nom` demandent une suppression récursive. */
function suppressionRecursive(nom, options) {
  if (nom === "rm") {
    return options.some(
      (option) =>
        /r/.test(optionsCourtes(option)) || option.startsWith("--rec"),
    );
  }
  const powershell = options.some((option) => RECURSIF_POWERSHELL.test(option));
  const cmd = RECURSIF_CMD.has(nom) && options.includes("/s");
  return powershell || cmd;
}

/** Raison du refus d'une suppression récursive ou d'un `find -delete`, ou null. */
export function suppressionInterdite(valeurs) {
  const find = valeurs.findIndex((mot) => nomDeCommande(mot) === "find");
  if (find >= 0 && valeurs.slice(find).includes("-delete")) {
    return "find -delete supprime en masse";
  }
  const debut = valeurs.findIndex((mot) =>
    SUPPRESSIONS.has(nomDeCommande(mot)),
  );
  if (debut < 0) return null;
  const suite = valeurs.slice(debut + 1);
  if (!suppressionRecursive(nomDeCommande(valeurs[debut]), suite)) return null;
  const horsWorktrees = suite
    .filter((mot) => !estUneOption(mot))
    .find((cible) => !dansLesWorktrees(cible));
  if (horsWorktrees === undefined) return null;
  return `suppression récursive hors de .worktrees/ (${horsWorktrees}) interdite`;
}
