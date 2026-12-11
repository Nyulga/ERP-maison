// Faux repository en mémoire du module `equipe` : même contrat que le vrai, pour tester
// le service sans base (règle `tests-par-couche`). Il stocke et relit, sans règle métier.
import type {
  EntrepriseAvecReglages,
  EssaiReserve,
  Installation,
  NouvelleInstallation,
  NouvelleSession,
  RepositoryEquipe,
  SessionEnregistree,
  TentativesConnexion,
} from "../equipe.types";
import type { EntrepriseDeTest, MembreDeTest } from "./fabriques";

export class FauxRepositoryEquipe implements RepositoryEquipe {
  readonly entreprises = new Map<string, EntrepriseDeTest>();
  readonly membres = new Map<string, MembreDeTest>();
  readonly sessions = new Map<string, NouvelleSession>();
  readonly tentatives = new Map<string, TentativesConnexion>();
  private panneDeRecherche: Error | null = null;

  ajouterEntreprise(entreprise: EntrepriseDeTest): void {
    this.entreprises.set(entreprise.id, entreprise);
  }

  ajouterMembre(membre: MembreDeTest): void {
    this.membres.set(membre.id, membre);
  }

  /**
   * Fait lever le prochain `trouverMembreParEmail`, une seule fois : simule un essai
   * interrompu (base injoignable, redémarrage) entre la réservation de son rang et
   * l'écriture du verrou (s17 AC1).
   */
  interrompreProchaineRecherche(): void {
    this.panneDeRecherche = new Error("Base injoignable (panne simulée).");
  }

  async trouverMembreParEmail(email: string) {
    const panne = this.panneDeRecherche;
    if (panne) {
      this.panneDeRecherche = null;
      throw panne;
    }
    const membre = [...this.membres.values()].find((m) => m.email === email);
    return membre ? { ...membre } : null;
  }

  /** Même condition que le vrai : seulement sur une ligne existante, sans verrou. */
  async poserVerrouSiAbsent(email: string, verrouilleJusqua: Date) {
    const tentatives = this.tentatives.get(email);
    if (tentatives && tentatives.verrouilleJusqua == null) {
      this.tentatives.set(email, { ...tentatives, verrouilleJusqua });
    }
  }

  /** Même contrat que le vrai : lecture et écriture sans `await` entre elles, donc atomiques. */
  async reserverEssai(email: string, maintenant: Date): Promise<EssaiReserve> {
    const precedentes = this.tentatives.get(email);
    const verrou = precedentes?.verrouilleJusqua;
    const verrouEchu =
      verrou != null && verrou.getTime() <= maintenant.getTime();
    const tentatives: TentativesConnexion =
      !precedentes || verrouEchu
        ? { email, echecs: 1, verrouilleJusqua: null }
        : { ...precedentes, echecs: precedentes.echecs + 1 };
    this.tentatives.set(email, tentatives);
    return {
      rang: tentatives.echecs,
      verrouilleJusqua: tentatives.verrouilleJusqua,
    };
  }

  async effacerTentatives(email: string) {
    this.tentatives.delete(email);
  }

  async creerSession(session: NouvelleSession) {
    this.sessions.set(session.empreinte, { ...session });
  }

  async lireSession(empreinte: string): Promise<SessionEnregistree | null> {
    const session = this.sessions.get(empreinte);
    const membre = session && this.membres.get(session.membreId);
    if (!session || !membre) return null;
    return {
      membreId: membre.id,
      entrepriseId: session.entrepriseId,
      nom: membre.nom,
      role: membre.role,
      actif: membre.actif,
      expireLe: session.expireLe,
    };
  }

  async prolongerSession(empreinte: string, expireLe: Date) {
    const session = this.sessions.get(empreinte);
    if (session) this.sessions.set(empreinte, { ...session, expireLe });
  }

  async supprimerSession(empreinte: string) {
    this.sessions.delete(empreinte);
  }

  async lireEntreprise(
    entrepriseId: string,
  ): Promise<EntrepriseAvecReglages | null> {
    const entreprise = this.entreprises.get(entrepriseId);
    return entreprise
      ? { nom: entreprise.nom, reglages: { ...entreprise.reglages } }
      : null;
  }

  async existeUneEntreprise() {
    return this.entreprises.size > 0;
  }

  async installer(installation: NouvelleInstallation): Promise<Installation> {
    const entrepriseId = `entreprise-${this.entreprises.size + 1}`;
    const membreId = `membre-${this.membres.size + 1}`;
    this.ajouterEntreprise({
      id: entrepriseId,
      nom: installation.entreprise.nom,
      reglages: { ...installation.reglages },
    });
    this.ajouterMembre({
      id: membreId,
      entrepriseId,
      actif: true,
      ...installation.chef,
    });
    return { entrepriseId, membreId };
  }
}
