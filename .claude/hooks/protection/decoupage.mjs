// Découpage d'une commande Bash ou PowerShell en sous-commandes et en mots (ADR 013).
// Chaque mot est lu sans ses guillemets (`ma''in` → `main`, `.e""nv` → `.env`) et en
// minuscules ; les cibles d'une redirection (`> fichier`) sont mises à part.

// Un mot (guillemets compris), une redirection (`>`, `>>`, `&>`, `>|`) ou un séparateur
// de sous-commandes (`;`, `&&`, `|`, `$(`, retour à la ligne…).
const MORCEAU =
  /((?:"[^"]*"|'[^']*'|[^\s"'<>;&|()\x60])+)|(&?>>?\|?)|([;&|\n()\x60])/g;

const lire = (brut) => ({
  texte: brut.replace(/["']/g, "").toLowerCase(),
  cite: /["']/.test(brut),
});

// `tube` : la sous-commande reçoit la sortie de la précédente (`… | Remove-Item`).
const nouvelle = (separateur) => ({
  mots: [],
  cibles: [],
  tube: separateur === "|",
});

/** Sous-commandes de la commande : `{ mots, cibles, tube }`, mots et cibles lus. */
export function decouper(commande) {
  const sousCommandes = [nouvelle("")];
  let redirection = false;
  for (const [, mot, fleche, separateur] of commande.matchAll(MORCEAU)) {
    if (separateur) sousCommandes.push(nouvelle(separateur));
    if (!mot) {
      redirection = Boolean(fleche);
      continue;
    }
    const courante = sousCommandes.at(-1);
    (redirection ? courante.cibles : courante.mots).push(lire(mot));
    redirection = false;
  }
  return sousCommandes.filter(
    ({ mots, cibles }) => mots.length + cibles.length > 0,
  );
}

/** Nom d'une commande sans son dossier ni `.exe` : `/usr/bin/rm` → `rm`. */
export const nomDeCommande = (mot) =>
  (
    String(mot).replaceAll("\\", "/").split("/").filter(Boolean).at(-1) ?? ""
  ).replace(/[.]exe$/, "");

/** Lettres d'un groupe d'options courtes (`-rf` donne `rf`), sinon une chaîne vide. */
export const optionsCourtes = (mot) =>
  /^-[a-z]+$/.test(mot) ? mot.slice(1) : "";

/** Vrai pour une option : `-x`, `--xx`, ou `/s`, `/s/q` à la manière de cmd. */
export const estUneOption = (mot) => /^(-|(\/[a-z])+$)/.test(mot);
