// Service du module `equipe` : session, déconnexion, accueil et installation. La
// connexion et son verrouillage vivent dans `equipe.connexion.ts`. Repository et
// horloge sont injectés (règle `principes`, D) ; aucune exception pour un refus attendu.
import "server-only";
import { empreinteDuJeton } from "@/core/crypto/jeton";
import { hacherMotDePasse } from "@/core/crypto/mot-de-passe";
import { erreurDeSaisie, type Resultat } from "@/core/resultat";
import { DUREE_SESSION_MS, seConnecter } from "./equipe.connexion";
import type {
  Accueil,
  ContexteSession,
  DependancesEquipe,
  Installation,
  SessionOuverte,
} from "./equipe.types";
import { schemaInstallation } from "./equipe.validation";

export type { DependancesEquipe } from "./equipe.types";

export type ServiceEquipe = {
  seConnecter(saisie: unknown): Promise<Resultat<SessionOuverte>>;
  lireSession(jeton: string): Promise<ContexteSession | null>;
  seDeconnecter(jeton: string): Promise<void>;
  lireAccueil(contexte: ContexteSession): Promise<Accueil | null>;
  installer(saisie: unknown): Promise<Resultat<Installation>>;
};

/** Réglages par défaut d'une entreprise installée (ADR 018) : 65 € HT de l'heure, TVA 20 %. */
export const REGLAGES_PAR_DEFAUT = {
  tauxHoraireCentimes: 6500,
  tauxTvaPointsBase: 2000,
} as const;

export const DEJA_INSTALLE = "DEJA_INSTALLE";

/**
 * Relit la session en base à chaque requête (ADR 001) : membre actif, session non
 * expirée. Seule une session valide est prolongée de 8 h (session glissante, ADR 018) ;
 * une session expirée, supprimée ou d'un membre inactif ne l'est jamais.
 */
async function lireSession(
  { repository, horloge }: DependancesEquipe,
  jeton: string,
): Promise<ContexteSession | null> {
  if (!jeton) return null;
  const empreinte = empreinteDuJeton(jeton);
  const session = await repository.lireSession(empreinte);
  const maintenant = horloge.maintenant().getTime();
  if (!session?.actif || session.expireLe.getTime() <= maintenant) return null;
  await repository.prolongerSession(
    empreinte,
    new Date(maintenant + DUREE_SESSION_MS),
  );
  const { membreId, entrepriseId, nom, role } = session;
  return { membreId, entrepriseId, nom, role };
}

/** L'accueil ne lit que l'entreprise de la session, jamais une autre (AC4). */
async function lireAccueil(
  { repository }: DependancesEquipe,
  contexte: ContexteSession,
): Promise<Accueil | null> {
  const entreprise = await repository.lireEntreprise(contexte.entrepriseId);
  if (!entreprise) return null;
  return {
    membre: { nom: contexte.nom, role: contexte.role },
    entreprise: { nom: entreprise.nom },
    reglages: entreprise.reglages,
  };
}

/** Première installation : refusée dès qu'une entreprise existe (AC6, ADR 018). */
async function installer(
  { repository }: DependancesEquipe,
  saisie: unknown,
): Promise<Resultat<Installation>> {
  const lecture = schemaInstallation.safeParse(saisie);
  if (!lecture.success) {
    return { ok: false, erreur: erreurDeSaisie(lecture.error) };
  }
  if (await repository.existeUneEntreprise()) {
    return {
      ok: false,
      erreur: {
        code: DEJA_INSTALLE,
        message: "L'application est déjà installée : une entreprise existe.",
      },
    };
  }
  const { nomEntreprise, nomChef, email, motDePasse } = lecture.data;
  const installation = await repository.installer({
    entreprise: { nom: nomEntreprise },
    reglages: { ...REGLAGES_PAR_DEFAUT },
    chef: {
      nom: nomChef,
      email,
      role: "chef_entreprise",
      empreinteMotDePasse: await hacherMotDePasse(motDePasse),
    },
  });
  return { ok: true, valeur: installation };
}

export function creerServiceEquipe(
  dependances: DependancesEquipe,
): ServiceEquipe {
  return {
    seConnecter: (saisie) => seConnecter(dependances, saisie),
    lireSession: (jeton) => lireSession(dependances, jeton),
    seDeconnecter: (jeton) =>
      dependances.repository.supprimerSession(empreinteDuJeton(jeton)),
    lireAccueil: (contexte) => lireAccueil(dependances, contexte),
    installer: (saisie) => installer(dependances, saisie),
  };
}
