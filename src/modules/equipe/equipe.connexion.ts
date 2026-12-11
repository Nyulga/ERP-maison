// Connexion d'un membre (s01 AC1, AC2, AC7) : réservation atomique du rang de l'essai par
// e-mail normalisé, verrouillage, vérification du mot de passe, ouverture d'une session
// neuve. Toujours le même refus, que l'e-mail existe ou non, verrouillé ou non (règle
// `sessions-et-jetons`).
import "server-only";
import { empreinteDuJeton, genererJeton } from "@/core/crypto/jeton";
import {
  hacherMotDePasse,
  verifierMotDePasse,
} from "@/core/crypto/mot-de-passe";
import {
  type ErreurMetier,
  erreurDeSaisie,
  type Resultat,
} from "@/core/resultat";
import type {
  DependancesEquipe,
  EssaiReserve,
  MembreAuthentifiable,
  SessionOuverte,
} from "./equipe.types";
import { schemaConnexion } from "./equipe.validation";

const MINUTE_MS = 60_000;

/** Durée d'une session, repoussée à chaque requête authentifiée (ADR 018). */
export const DUREE_SESSION_MS = 8 * 60 * MINUTE_MS;

/** Nombre d'échecs qui verrouille un identifiant, et durée du verrou (AC7, ADR 018). */
export const ECHECS_AVANT_VERROU = 5;
export const DUREE_VERROU_MS = 15 * MINUTE_MS;

export const IDENTIFIANTS_INVALIDES = "IDENTIFIANTS_INVALIDES";

/** Le seul refus d'une connexion : il ne dit jamais si l'e-mail existe ni s'il est verrouillé. */
const ECHEC_DE_CONNEXION: ErreurMetier = {
  code: IDENTIFIANTS_INVALIDES,
  message: "E-mail ou mot de passe incorrect.",
};

const echec = (): Resultat<SessionOuverte> => ({
  ok: false,
  erreur: { ...ECHEC_DE_CONNEXION },
});

/**
 * Un essai est refusé sans vérifier le mot de passe quand l'identifiant est verrouillé, ou
 * quand il arrive au-delà du 5e dans la fenêtre : dans une rafale simultanée, les essais
 * suivants n'atteignent jamais argon2, même avec le bon mot de passe (revue F1, décision
 * du PO du 2026-12-11).
 */
const estRefuseSansVerifier = (essai: EssaiReserve, maintenant: Date) =>
  (essai.verrouilleJusqua != null &&
    maintenant.getTime() < essai.verrouilleJusqua.getTime()) ||
  essai.rang > ECHECS_AVANT_VERROU;

/**
 * Vrai seulement pour un membre actif dont le mot de passe correspond. Pour un e-mail
 * inconnu, le mot de passe est tout de même haché : la réponse prend le même temps
 * qu'un mauvais mot de passe et ne trahit pas l'existence du compte (AC2).
 */
async function authentifier(
  membre: MembreAuthentifiable | null,
  motDePasse: string,
): Promise<boolean> {
  if (!membre) {
    await hacherMotDePasse(motDePasse);
    return false;
  }
  const correspond = await verifierMotDePasse(
    membre.empreinteMotDePasse,
    motDePasse,
  );
  return correspond && membre.actif;
}

/**
 * Un échec vérifié au 5e rang verrouille l'identifiant 15 minutes. Les essais refusés sans
 * vérification ne passent pas ici : un verrou en cours n'est donc jamais prolongé.
 */
async function verrouillerSiDernierEssai(
  { repository, horloge }: DependancesEquipe,
  email: string,
  essai: EssaiReserve,
): Promise<void> {
  if (essai.rang < ECHECS_AVANT_VERROU) return;
  const verrouilleJusqua = new Date(
    horloge.maintenant().getTime() + DUREE_VERROU_MS,
  );
  await repository.enregistrerTentatives({
    email,
    echecs: essai.rang,
    verrouilleJusqua,
  });
}

/** Une session neuve à chaque connexion, jamais la reprise d'une ancienne. */
async function ouvrirSession(
  { repository, horloge }: DependancesEquipe,
  membre: MembreAuthentifiable,
): Promise<SessionOuverte> {
  const jeton = genererJeton();
  const expireLe = new Date(horloge.maintenant().getTime() + DUREE_SESSION_MS);
  await repository.creerSession({
    empreinte: empreinteDuJeton(jeton),
    membreId: membre.id,
    entrepriseId: membre.entrepriseId,
    expireLe,
  });
  return { jeton, expireLe };
}

export async function seConnecter(
  dependances: DependancesEquipe,
  saisie: unknown,
): Promise<Resultat<SessionOuverte>> {
  const lecture = schemaConnexion.safeParse(saisie);
  if (!lecture.success) {
    return { ok: false, erreur: erreurDeSaisie(lecture.error) };
  }
  const { email, motDePasse } = lecture.data;
  const { repository, horloge } = dependances;
  // Le rang est réservé avant toute vérification : des essais simultanés ne passent
  // jamais tous le contrôle (revue F1).
  const maintenant = horloge.maintenant();
  const essai = await repository.reserverEssai(email, maintenant);
  if (estRefuseSansVerifier(essai, maintenant)) return echec();

  const membre = await repository.trouverMembreParEmail(email);
  const authentifie = await authentifier(membre, motDePasse);
  if (!membre || !authentifie) {
    await verrouillerSiDernierEssai(dependances, email, essai);
    return echec();
  }
  await repository.effacerTentatives(email);
  return { ok: true, valeur: await ouvrirSession(dependances, membre) };
}
