// Écritures par une commande (ADR 013, T2) : une redirection, une commande qui écrit,
// déplace ou supprime, ou un interpréteur qui écrit un fichier ne touche pas un fichier
// protégé. Sans cela, Bash rouvrait tout ce que refuse le hook sur Edit et Write.
import { ecritureInterdite } from "./chemins.mjs";
import { estUneOption, nomDeCommande } from "./decoupage.mjs";

// Toutes leurs opérandes sont écrites, déplacées ou supprimées.
const ECRIVAINS = new Set([
  "rm",
  "unlink",
  "mv",
  "tee",
  "touch",
  "truncate",
  "ln",
  "dd",
  "chmod",
  "chown",
  "set-content",
  "sc",
  "add-content",
  "ac",
  "out-file",
  "clear-content",
  "clc",
  "remove-item",
  "ri",
  "del",
  "erase",
  "rd",
  "rmdir",
  "move-item",
  "mi",
  "move",
  "rename-item",
  "rni",
  "ren",
  "new-item",
  "ni",
]);
// Seule la dernière opérande (la destination) est écrite.
const COPIEURS = new Set([
  "cp",
  "copy",
  "copy-item",
  "cpi",
  "xcopy",
  "install",
]);
// Écrivent seulement avec `-i` (modification en place).
const EDITEURS_EN_PLACE = new Set(["sed", "perl"]);
export const INTERPRETEURS = new Set([
  "node",
  "deno",
  "bun",
  "python",
  "python3",
  "py",
  "ruby",
  "php",
  "pwsh",
  "powershell",
]);
const API_D_ECRITURE =
  /writefile|appendfile|createwritestream|rmsync|rmdir|unlink|rename|copyfile|cpsync|truncate|write_text|write_bytes|os\.remove|shutil|set-content|add-content|out-file|\.write\(|\bopen\(/;
const SEPARATEURS_DE_CODE = /[\s"'\x60(),;+[\]{}=]+/;

/** Un mot, ou sa valeur après `=` (`of=biome.json`, `--output=biome.json`). */
const protege = (mot) =>
  ecritureInterdite(mot) ?? ecritureInterdite(mot.split("=").at(-1));

/** Opérandes que la commande d'écriture trouvée dans les mots va modifier. */
function operandesEcrites(valeurs) {
  const debut = valeurs.findIndex((mot) => {
    const nom = nomDeCommande(mot);
    return (
      ECRIVAINS.has(nom) || COPIEURS.has(nom) || EDITEURS_EN_PLACE.has(nom)
    );
  });
  if (debut < 0) return [];
  const nom = nomDeCommande(valeurs[debut]);
  const suite = valeurs.slice(debut + 1);
  const operandes = suite.filter((mot) => !estUneOption(mot));
  if (COPIEURS.has(nom)) return operandes.slice(-1);
  if (EDITEURS_EN_PLACE.has(nom)) {
    const enPlace = suite.some((mot) => /^(-[a-z]*i|--in-place)/.test(mot));
    return enPlace ? operandes : [];
  }
  return operandes;
}

/** Morceaux de code d'un interpréteur qui écrit (`writeFileSync('biome.json')`). */
function cheminsDansLeCode(valeurs) {
  if (!valeurs.some((mot) => INTERPRETEURS.has(nomDeCommande(mot)))) return [];
  const texte = valeurs.join(" ");
  return API_D_ECRITURE.test(texte) ? texte.split(SEPARATEURS_DE_CODE) : [];
}

/** Raison du refus si la sous-commande écrit dans un fichier protégé, ou null. */
export function ecritureParCommande(valeurs, cibles) {
  const candidats = [
    ...cibles,
    ...operandesEcrites(valeurs),
    ...cheminsDansLeCode(valeurs),
  ];
  for (const candidat of candidats) {
    const raison = protege(candidat);
    if (raison) return `écriture refusée par la commande — ${raison}`;
  }
  return null;
}
