// Témoin « client enregistré » (chore crud-corrections) : un cookie de courte durée posé par
// l'action d'écriture juste avant de revenir à la liste, lu par la liste pour afficher le
// message de réussite, puis effacé par le navigateur une fois le message montré. Un cookie
// plutôt qu'un paramètre d'adresse : la liste reste à l'adresse `/clients`, celle que vérifie
// l'E2E de s02. Il ne porte aucune donnée : ni client, ni entreprise, ni session.

/** Nom du cookie témoin. */
export const NOM_TEMOIN_ENREGISTREMENT = "client-enregistre";

/**
 * Chemin du témoin : la racine, et non `/clients`. Le navigateur l'efface par l'API Cookie
 * Store, qui ajoute toujours un `/` final au chemin donné : `/clients` y deviendrait
 * `/clients/` et ne désignerait plus le témoin. Seule la liste des clients le lit.
 */
export const CHEMIN_TEMOIN_ENREGISTREMENT = "/";

/** Durée de vie du témoin, en secondes : le temps du retour à la liste, sans plus. */
export const DUREE_TEMOIN_ENREGISTREMENT_SECONDES = 60;
