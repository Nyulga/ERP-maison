// Recherche textuelle sans casse ni accents (ADR 020) : un nom se range sous une forme
// normalisée, et la saisie de recherche passe par la même fonction, pour que « benoit »
// trouve « Benoît ». Le motif `LIKE` échappe ses jokers : un `%` ou un `_` saisi se cherche
// tel quel (règle `entrees-et-sorties`).

/** Marques diacritiques combinantes, séparées de leur lettre par la décomposition NFD. */
const DIACRITIQUES = /\p{M}/gu;

/** Caractères spéciaux du motif `LIKE` de PostgreSQL, son caractère d'échappement compris. */
const SPECIAUX_DU_MOTIF = /[\\%_]/g;

/** Le texte en minuscules, sans accents : « Benoît » → « benoit ». */
export function normaliserPourRecherche(texte: string): string {
  return texte.normalize("NFD").replace(DIACRITIQUES, "").toLowerCase();
}

/**
 * Motif `LIKE` « contient » : `\`, `%` et `_` échappés par `\` (l'échappement par défaut
 * de PostgreSQL), puis entourés de `%`. Le texte reçu est déjà normalisé.
 */
export function motifLike(texte: string): string {
  return `%${texte.replace(SPECIAUX_DU_MOTIF, "\\$&")}%`;
}
