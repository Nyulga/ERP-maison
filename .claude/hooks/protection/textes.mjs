// Textes qu'une commande cite sans les exécuter (ADR 013, 014) : le message d'un commit
// (`-m`, ou un heredoc lu par `git commit -F -`) et le titre ou le corps d'une pull
// request ou d'une issue (`gh pr|issue create|edit|comment --body …`). Ils ne sont
// jamais analysés : ils peuvent citer `.env.local` ou `git reset --hard`.
import { positionsDesMessages } from "./git.mjs";

const GH_TEXTES = new Set(["--body", "-b", "--title", "-t"]);
const GH_TEXTE_COLLE = /^--(body|title)=/;
const GH_ACTIONS = new Set(["create", "edit", "comment"]);
const OPERATEUR_HEREDOC = /<<-?\s*(['"]?)([A-Za-z_][\w-]*)\1/;
const COMMIT_DEPUIS_L_ENTREE =
  /\bgit\b.*\bcommit\b.*(\s-[a-z]*F\s*-(\s|$)|\s--file(=|\s+)-(\s|$))/;

const premierMot = (valeurs) =>
  valeurs.find((mot) => !/^[\w$:]+=/.test(mot)) ?? "";

/** Positions du titre et du corps d'une commande `gh pr|issue create|edit|comment`. */
function positionsDesTextesGh(valeurs) {
  const positions = new Set();
  const debut = valeurs.indexOf(premierMot(valeurs));
  const [gh, objet, action] = valeurs.slice(debut);
  const cible = gh === "gh" && (objet === "pr" || objet === "issue");
  if (!cible || !GH_ACTIONS.has(action)) return positions;
  for (let i = debut + 3; i < valeurs.length; i++) {
    if (GH_TEXTE_COLLE.test(valeurs[i])) positions.add(i);
    if (GH_TEXTES.has(valeurs[i])) positions.add(++i);
  }
  return positions;
}

/** Positions des mots qui ne sont que du texte cité. */
export function positionsDesTextes(valeurs) {
  return new Set([
    ...positionsDesMessages(valeurs),
    ...positionsDesTextesGh(valeurs),
  ]);
}

/**
 * La commande sans le corps des heredocs lus par `git commit -F -` : ce corps est le
 * message du commit. Le corps d'un autre heredoc (`bash <<EOF`) reste analysé : il
 * peut être exécuté.
 */
export function sansMessageEnHeredoc(commande) {
  const lignes = commande.split("\n");
  const gardees = [];
  for (let i = 0; i < lignes.length; i++) {
    gardees.push(lignes[i]);
    const operateur = lignes[i].match(OPERATEUR_HEREDOC);
    if (!operateur || !COMMIT_DEPUIS_L_ENTREE.test(lignes[i])) continue;
    while (i + 1 < lignes.length && lignes[i + 1].trim() !== operateur[2]) i++;
    i++;
  }
  return gardees.join("\n");
}
