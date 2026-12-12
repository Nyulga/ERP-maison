// Initiales affichées par la coque : le monogramme de l'entreprise et l'avatar du membre
// connecté. Calculées à l'affichage à partir du nom, rien n'est stocké.

/** Nombre de lettres d'un monogramme (« DE » pour « Delorme Électricité »). */
const LETTRES_DU_MONOGRAMME = 2;

/**
 * Premières lettres des premiers mots d'un nom, en capitales et sans accent : « Studio
 * Démo E2E » donne « SD ». Les mots qui ne commencent pas par une lettre (« & ») sont sautés.
 */
export function initialesDe(nom: string): string {
  return nom
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .split(/\s+/)
    .filter((mot) => /^\p{L}/u.test(mot))
    .slice(0, LETTRES_DU_MONOGRAMME)
    .map((mot) => mot[0].toUpperCase())
    .join("");
}
