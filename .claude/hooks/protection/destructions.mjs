// Suppressions en masse (ADR 012, 013, 014), par toutes les voies d'une sous-commande :
// `rm -r`, `Remove-Item -Re…`, `rd|rmdir|del /s`, `rimraf`, `find … -delete|-exec rm`,
// `xargs rm` et `… | Remove-Item`. Seuls les dossiers de `nettoyage.mjs` sont admis ;
// `git rm -r` reste permis : Git garde l'historique de ce qu'il retire.
import { estUneOption, nomDeCommande, optionsCourtes } from "./decoupage.mjs";
import { argumentsGit } from "./git.mjs";
import { refusDeSuppression, suppressionAdmise } from "./nettoyage.mjs";

const SUPPRESSIONS = new Set([
  "rm",
  "remove-item",
  "ri",
  "del",
  "erase",
  "rd",
  "rmdir",
  "unlink",
  "shred",
  "rimraf",
]);
const RECURSIF_POWERSHELL = /^-r(e(c(u(r(s(e)?)?)?)?)?)?$/;
const RECURSIF_CMD = new Set(["rd", "rmdir", "del", "erase"]);
const OPTION_CMD_S = /^(\/[a-z])*\/s(\/[a-z])*$/;
const DEBUT_D_EXPRESSION_FIND = /^[-(!]/;
const ACTIONS_FIND = new Set(["-exec", "-execdir", "-ok", "-okdir"]);

const estUneSuppression = (mot) =>
  SUPPRESSIONS.has(nomDeCommande(mot).replace(/@.*$/, ""));

/** Vrai si les options de la commande `nom` demandent une suppression récursive. */
function suppressionRecursive(nom, options) {
  if (nom.startsWith("rimraf")) return true;
  if (nom === "rm") {
    return options.some(
      (option) =>
        /r/.test(optionsCourtes(option)) || option.startsWith("--rec"),
    );
  }
  const powershell = options.some((option) => RECURSIF_POWERSHELL.test(option));
  const cmd =
    RECURSIF_CMD.has(nom) &&
    options.some((option) => OPTION_CMD_S.test(option));
  return powershell || cmd;
}

const premiereRefusee = (cibles) =>
  cibles.find((cible) => !suppressionAdmise(cible));

/** `find <départs> … -delete | -exec rm` : chaque départ doit être admis. */
function findInterdit(valeurs) {
  const find = valeurs.findIndex((mot) => nomDeCommande(mot) === "find");
  if (find < 0) return null;
  const suite = valeurs.slice(find + 1);
  const supprime =
    suite.includes("-delete") ||
    suite.some(
      (mot, i) =>
        ACTIONS_FIND.has(mot) && estUneSuppression(suite[i + 1] ?? ""),
    );
  if (!supprime) return null;
  const fin = suite.findIndex((mot) => DEBUT_D_EXPRESSION_FIND.test(mot));
  const departs = suite.slice(0, fin < 0 ? suite.length : fin);
  const refusee = premiereRefusee(departs.length > 0 ? departs : ["."]);
  return refusee
    ? `find -delete|-exec rm : ${refusDeSuppression(refusee)}`
    : null;
}

/** `xargs rm`, ou une suppression sans chemin qui lit un tube : la liste est inconnue. */
function suppressionSansListe(valeurs, tube, debut) {
  const xargs = valeurs.findIndex((mot) => nomDeCommande(mot) === "xargs");
  if (xargs >= 0 && xargs < debut) {
    return "xargs rm supprime une liste de fichiers qu'on ne voit pas : la nommer";
  }
  const operandes = valeurs
    .slice(debut + 1)
    .filter((mot) => !estUneOption(mot));
  if (tube && operandes.length === 0) {
    return "… | Remove-Item supprime ce que la commande précédente liste : nommer les chemins";
  }
  return null;
}

/** Raison du refus d'une suppression en masse dans la sous-commande, ou null. */
export function suppressionInterdite(valeurs, tube = false) {
  if (argumentsGit(valeurs)?.action === "rm") return null;
  const parFind = findInterdit(valeurs);
  if (parFind) return parFind;
  const debut = valeurs.findIndex(estUneSuppression);
  if (debut < 0) return null;
  const sansListe = suppressionSansListe(valeurs, tube, debut);
  if (sansListe) return sansListe;
  const nom = nomDeCommande(valeurs[debut]);
  const suite = valeurs.slice(debut + 1);
  if (!suppressionRecursive(nom, suite)) return null;
  const refusee = premiereRefusee(suite.filter((mot) => !estUneOption(mot)));
  return refusee === undefined ? null : refusDeSuppression(refusee);
}
