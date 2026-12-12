// Types du module `clients-chantiers` : le client, sa saisie validée, une page de la liste,
// et le contrat du repository dont le service a besoin (inversion des dépendances, règle
// `principes`).
import type { ContexteSession } from "@/modules/equipe";

export type { ContexteSession };

/** Fiche client : nom et e-mail obligatoires, le reste facultatif (`null`). */
export type Client = {
  id: string;
  nom: string;
  email: string;
  telephone: string | null;
  rue: string | null;
  codePostal: string | null;
  ville: string | null;
};

/** Saisie validée d'un client, telle que le repository l'écrit. */
export type SaisieClient = Omit<Client, "id">;

/**
 * Une page de la liste, triée par nom ; `suivante` dit s'il reste des clients après,
 * `total` compte tous les clients de l'entreprise qui répondent à la recherche, `taillePage`
 * est le nombre de clients par page.
 */
export type PageDeClients = {
  clients: Client[];
  page: number;
  suivante: boolean;
  total: number;
  taillePage: number;
};

/**
 * Recherche dans la liste : `q` est le texte saisi, brut (le repository le normalise et
 * l'échappe ; vide = tous les clients) ; `page` commence à 1.
 */
export type RechercheClients = { q: string; page: number };

/**
 * Issue d'une écriture : le client écrit, ou la raison du refus — e-mail déjà utilisé dans
 * l'entreprise, ou client introuvable dans l'entreprise. Jamais une exception.
 */
export type EcritureClient =
  | { ok: true; client: Client }
  | { ok: false; refus: "email-deja-utilise" | "client-introuvable" };

/**
 * Accès aux clients. Chaque méthode reçoit l'entreprise de la session et ne lit ni n'écrit
 * jamais le client d'une autre entreprise.
 */
export interface RepositoryClients {
  creer(entrepriseId: string, saisie: SaisieClient): Promise<EcritureClient>;
  modifier(
    entrepriseId: string,
    id: string,
    saisie: SaisieClient,
  ): Promise<EcritureClient>;
  lire(entrepriseId: string, id: string): Promise<Client | null>;
  lister(
    entrepriseId: string,
    recherche: RechercheClients,
  ): Promise<PageDeClients>;
}

/** Dépendances du service, injectées par l'assemblage ou par un test. */
export type DependancesClients = { repository: RepositoryClients };
