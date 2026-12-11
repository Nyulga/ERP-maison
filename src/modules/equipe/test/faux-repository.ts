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

/**
 * Une ligne de tentatives ne compte plus à `maintenant` : verrou échu, ou, sans verrou, dernier
 * essai antérieur ou égal à `maintenant − fenetreMs`. Jamais sous un verrou en cours. Mêmes
 * conditions que le SQL du vrai repository (s18).
 */
function nePlusCompter(
  tentatives: TentativesConnexion,
  maintenant: Date,
  fenetreMs: number,
): boolean {
  const verrou = tentatives.verrouilleJusqua;
  if (verrou != null) return verrou.getTime() <= maintenant.getTime();
  return tentatives.dernierEssai.getTime() <= maintenant.getTime() - fenetreMs;
}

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

  /**
   * Même contrat que le vrai : lecture et écriture sans `await` entre elles, donc atomiques.
   * Le rang repart à 1 sur un verrou échu, ou, sans verrou, sur un dernier essai sorti de
   * la fenêtre (s18) ; chaque essai écrit son instant.
   */
  async reserverEssai(
    email: string,
    maintenant: Date,
    fenetreMs: number,
  ): Promise<EssaiReserve> {
    const precedentes = this.tentatives.get(email);
    const tentatives: TentativesConnexion =
      !precedentes || nePlusCompter(precedentes, maintenant, fenetreMs)
        ? { email, echecs: 1, verrouilleJusqua: null, dernierEssai: maintenant }
        : {
            ...precedentes,
            echecs: precedentes.echecs + 1,
            dernierEssai: maintenant,
          };
    this.tentatives.set(email, tentatives);
    return {
      rang: tentatives.echecs,
      verrouilleJusqua: tentatives.verrouilleJusqua,
    };
  }

  /** Mêmes conditions que le vrai (s18) : seulement cette entreprise, jamais un verrou en cours. */
  async purgerApresConnexion(
    entrepriseId: string,
    maintenant: Date,
    fenetreMs: number,
  ) {
    for (const [empreinte, session] of this.sessions) {
      if (
        session.entrepriseId === entrepriseId &&
        session.expireLe.getTime() <= maintenant.getTime()
      ) {
        this.sessions.delete(empreinte);
      }
    }
    for (const [email, tentatives] of this.tentatives) {
      if (nePlusCompter(tentatives, maintenant, fenetreMs)) {
        this.tentatives.delete(email);
      }
    }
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
