// Repository du module `clients-chantiers` : accès Drizzle aux clients. Aucune règle
// métier ici : il stocke et relit. Chaque requête est filtrée par l'entreprise reçue de la
// session (règle `cloisonnement-et-roles`) ; un identifiant venu de l'URL ne suffit jamais
// à lire ou à modifier une fiche. Un e-mail déjà pris est renvoyé comme refus, jamais comme
// exception (règle `validation-et-erreurs`).
import "server-only";
import { and, asc, count, eq, like, type SQL } from "drizzle-orm";
import type { Base, Transaction } from "@/core/db/client";
import { motifLike, normaliserPourRecherche } from "@/core/recherche";
import { clients } from "./clients-chantiers.schema";
import type {
  Client,
  EcritureClient,
  PageDeClients,
  RechercheClients,
  RepositoryClients,
  SaisieClient,
} from "./clients-chantiers.types";

/** La base de l'application, ou une transaction ouverte sur elle. */
export type ExecuteurClients = Base | Transaction;

/** Clients par page de la liste (décision du PO, s02). */
export const TAILLE_PAGE_CLIENTS = 50;

/** Code PostgreSQL d'une violation d'unicité, et l'index qui porte l'e-mail par entreprise. */
const VIOLATION_UNICITE = "23505";
const INDEX_EMAIL_PAR_ENTREPRISE = "clients_entreprise_email_idx";

/** Colonnes renvoyées : la fiche, sans l'entreprise ni le nom de recherche. */
const FICHE = {
  id: clients.id,
  nom: clients.nom,
  email: clients.email,
  telephone: clients.telephone,
  rue: clients.rue,
  codePostal: clients.codePostal,
  ville: clients.ville,
};

/** La ligne écrite : la saisie et son nom de recherche, recalculé à chaque écriture (ADR 020). */
const ligneDe = (saisie: SaisieClient) => ({
  ...saisie,
  nomRecherche: normaliserPourRecherche(saisie.nom),
});

/** Vrai quand l'erreur, ou sa cause (Drizzle l'enveloppe), viole l'unicité de l'e-mail. */
function estEmailDejaPris(erreur: unknown): boolean {
  const cause = erreur instanceof Error && erreur.cause ? erreur.cause : erreur;
  const { code, constraint } = (cause ?? {}) as {
    code?: string;
    constraint?: string;
  };
  return (
    code === VIOLATION_UNICITE && constraint === INDEX_EMAIL_PAR_ENTREPRISE
  );
}

/**
 * Écrit dans sa propre transaction — un point de sauvegarde quand `db` en est déjà une :
 * une violation d'unicité n'annule ainsi que cette écriture, jamais la transaction de
 * l'appelant, et devient un refus. Aucune ligne écrite : le client est introuvable.
 */
async function ecrire(
  db: ExecuteurClients,
  ecriture: (tx: Transaction) => Promise<Client[]>,
): Promise<EcritureClient> {
  try {
    const [client] = await db.transaction(ecriture);
    if (!client) return { ok: false, refus: "client-introuvable" };
    return { ok: true, client };
  } catch (erreur) {
    if (estEmailDejaPris(erreur)) {
      return { ok: false, refus: "email-deja-utilise" };
    }
    throw erreur;
  }
}

/** Une fiche de l'entreprise : `id` **et** `entreprise_id`, jamais l'un sans l'autre. */
const deLEntreprise = (entrepriseId: string, id: string) =>
  and(eq(clients.id, id), eq(clients.entrepriseId, entrepriseId));

async function lire(
  db: ExecuteurClients,
  entrepriseId: string,
  id: string,
): Promise<Client | null> {
  const [client] = await db
    .select(FICHE)
    .from(clients)
    .where(deLEntreprise(entrepriseId, id));
  return client ?? null;
}

/**
 * Une page de la liste de l'entreprise, triée par nom (sans casse ni accents), filtrée par
 * nom quand `q` n'est pas vide. Une ligne de plus que la page est lue pour savoir s'il en
 * reste une suivante ; le total compte, en une requête, exactement ce que la page filtre
 * (l'entreprise, puis la recherche).
 */
async function lister(
  db: ExecuteurClients,
  entrepriseId: string,
  { q, page }: RechercheClients,
): Promise<PageDeClients> {
  const recherche = normaliserPourRecherche(q);
  const filtres: SQL[] = [eq(clients.entrepriseId, entrepriseId)];
  if (recherche) filtres.push(like(clients.nomRecherche, motifLike(recherche)));
  const lignes = await db
    .select(FICHE)
    .from(clients)
    .where(and(...filtres))
    .orderBy(asc(clients.nomRecherche), asc(clients.nom), asc(clients.id))
    .limit(TAILLE_PAGE_CLIENTS + 1)
    .offset((page - 1) * TAILLE_PAGE_CLIENTS);
  const [{ total }] = await db
    .select({ total: count() })
    .from(clients)
    .where(and(...filtres));
  return {
    clients: lignes.slice(0, TAILLE_PAGE_CLIENTS),
    page,
    suivante: lignes.length > TAILLE_PAGE_CLIENTS,
    total,
    taillePage: TAILLE_PAGE_CLIENTS,
  };
}

export function creerRepositoryClients(
  db: ExecuteurClients,
): RepositoryClients {
  return {
    creer: (entrepriseId, saisie) =>
      ecrire(db, (tx) =>
        tx
          .insert(clients)
          .values({ entrepriseId, ...ligneDe(saisie) })
          .returning(FICHE),
      ),
    modifier: (entrepriseId, id, saisie) =>
      ecrire(db, (tx) =>
        tx
          .update(clients)
          .set(ligneDe(saisie))
          .where(deLEntreprise(entrepriseId, id))
          .returning(FICHE),
      ),
    lire: (entrepriseId, id) => lire(db, entrepriseId, id),
    lister: (entrepriseId, recherche) => lister(db, entrepriseId, recherche),
  };
}
