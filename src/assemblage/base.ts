// Connexion unique de l'application à la base. C'est la seule instance unique admise
// par la règle `principes` : elle est créée ici, à l'assemblage, puis passée aux
// services par les portes (`src/app/`), jamais importée par un module (ADR 010).
//
// Elle est ouverte à la première requête, pas à l'import : `pnpm build` et l'image Docker
// importent ce fichier sans base ni `DATABASE_URL` (ADR 009). À l'exécution, rien ne
// change : même URL lue par `lireEnvironnement()`, même pool, mêmes requêtes.
import { type Base, creerBase } from "@/core/db/client";
import { lireEnvironnement } from "@/core/env";

let connexion: ReturnType<typeof creerBase> | undefined;

/** La connexion, créée au premier appel puis réutilisée. */
function ouvrir(): Base {
  connexion ??= creerBase(lireEnvironnement().DATABASE_URL);
  return connexion.db;
}

/**
 * La base passée aux repositories : chaque accès est renvoyé vers la vraie connexion,
 * ouverte au premier usage. Les méthodes restent liées à la connexion (`this`).
 */
export const base: Base = new Proxy(Object.create(null) as Base, {
  get(_vide, propriete) {
    const db = ouvrir();
    const valeur: unknown = Reflect.get(db, propriete, db);
    return typeof valeur === "function" ? valeur.bind(db) : valeur;
  },
});

/** Ferme le pool s'il a été ouvert ; sans effet sinon (scripts). */
export async function fermerBase(): Promise<void> {
  await connexion?.fermer();
}
