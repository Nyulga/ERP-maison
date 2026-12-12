// Faux repository en mémoire du module `clients-chantiers` : même contrat que le vrai,
// pour tester le service sans base (règle `services.md`). Il stocke et relit, sans
// règle métier : la clause d'entreprise et l'unicité de l'e-mail par entreprise sont
// celles de la base, la recherche ignore casse et accents comme `nom_recherche` (ADR 020).
import type {
  Client,
  EcritureClient,
  PageDeClients,
  RechercheClients,
  RepositoryClients,
  SaisieClient,
} from "../clients-chantiers.types";

type ClientRange = Client & { entrepriseId: string };

const TAILLE_PAGE = 50;

/** Identifiant de forme uuid, déterministe : le n-ième client créé. */
const identifiant = (rang: number) =>
  `00000000-0000-4000-8000-${String(rang).padStart(12, "0")}`;

const sansCasseNiAccents = (texte: string) =>
  texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const copie = ({ entrepriseId: _, ...client }: ClientRange): Client => ({
  ...client,
});

export class FauxRepositoryClients implements RepositoryClients {
  readonly clients = new Map<string, ClientRange>();

  private emailPris(entrepriseId: string, email: string, sauf?: string) {
    return [...this.clients.values()].some(
      (c) =>
        c.entrepriseId === entrepriseId && c.email === email && c.id !== sauf,
    );
  }

  async creer(
    entrepriseId: string,
    saisie: SaisieClient,
  ): Promise<EcritureClient> {
    if (this.emailPris(entrepriseId, saisie.email)) {
      return { ok: false, refus: "email-deja-utilise" };
    }
    const client = { id: identifiant(this.clients.size + 1), ...saisie };
    this.clients.set(client.id, { ...client, entrepriseId });
    return { ok: true, client: { ...client } };
  }

  async modifier(
    entrepriseId: string,
    id: string,
    saisie: SaisieClient,
  ): Promise<EcritureClient> {
    if (this.clients.get(id)?.entrepriseId !== entrepriseId) {
      return { ok: false, refus: "client-introuvable" };
    }
    if (this.emailPris(entrepriseId, saisie.email, id)) {
      return { ok: false, refus: "email-deja-utilise" };
    }
    this.clients.set(id, { id, ...saisie, entrepriseId });
    return { ok: true, client: { id, ...saisie } };
  }

  async lire(entrepriseId: string, id: string): Promise<Client | null> {
    const client = this.clients.get(id);
    return client?.entrepriseId === entrepriseId ? copie(client) : null;
  }

  async lister(
    entrepriseId: string,
    { q, page }: RechercheClients,
  ): Promise<PageDeClients> {
    const motif = sansCasseNiAccents(q);
    const trouves = [...this.clients.values()]
      .filter((c) => c.entrepriseId === entrepriseId)
      .filter((c) => sansCasseNiAccents(c.nom).includes(motif))
      .sort((a, b) => a.nom.localeCompare(b.nom));
    const debut = (page - 1) * TAILLE_PAGE;
    return {
      clients: trouves.slice(debut, debut + TAILLE_PAGE).map(copie),
      page,
      suivante: trouves.length > debut + TAILLE_PAGE,
      total: trouves.length,
      taillePage: TAILLE_PAGE,
    };
  }
}
