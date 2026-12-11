// Connexion d'un membre (s01 AC1, AC2, AC7 ; s17 ; s18) : réservation atomique du rang de
// l'essai par e-mail normalisé, sur une fenêtre de 15 min, verrouillage, vérification du mot
// de passe, purge des sessions expirées et des tentatives périmées, ouverture d'une session
// neuve. Toujours le même refus, que l'e-mail existe ou non, verrouillé ou non (règle
// `sessions-et-jetons`). Le verrou est posé par une écriture conditionnelle qui ne
// remplace jamais un verrou existant (ADR 021).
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
  RepositoryEquipe,
  SessionOuverte,
} from "./equipe.types";
import { schemaConnexion } from "./equipe.validation";

const MINUTE_MS = 60_000;

/** Durée d'une session, repoussée à chaque requête authentifiée (ADR 018). */
export const DUREE_SESSION_MS = 8 * 60 * MINUTE_MS;

/**
 * Nombre d'échecs qui verrouille un identifiant, et durée du verrou (AC7, ADR 018). La même
 * durée borne la fenêtre du compteur d'échecs et la purge des tentatives (s18, ADR 022) :
 * une seule constante, décision du PO.
 */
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
 * du PO du 2026-12-11, ADR 021).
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
 * Verrouille l'identifiant 15 minutes à partir de `depuis`, seulement s'il n'a aucun verrou :
 * l'écriture conditionnelle du repository ne remplace jamais un verrou existant, donc ne le
 * prolonge jamais (s01 AC7, ADR 021).
 */
async function verrouiller(
  repository: RepositoryEquipe,
  email: string,
  depuis: Date,
): Promise<void> {
  const verrouilleJusqua = new Date(depuis.getTime() + DUREE_VERROU_MS);
  await repository.poserVerrouSiAbsent(email, verrouilleJusqua);
}

/**
 * Un échec vérifié au 5e rang verrouille l'identifiant. Si un essai plus rapide, refusé
 * au-delà du 5e rang, a déjà posé le verrou, celui-ci reste tel quel.
 */
async function verrouillerSiDernierEssai(
  { repository, horloge }: DependancesEquipe,
  email: string,
  essai: EssaiReserve,
): Promise<void> {
  if (essai.rang < ECHECS_AVANT_VERROU) return;
  await verrouiller(repository, email, horloge.maintenant());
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
  // Un dernier essai vieux de plus de 15 min, sans verrou en cours, ne compte plus (s18).
  const essai = await repository.reserverEssai(
    email,
    maintenant,
    DUREE_VERROU_MS,
  );
  if (estRefuseSansVerifier(essai, maintenant)) {
    // Au-delà du 5e rang et sans verrou, deux cas réels : une rafale en cours, dont le 5e
    // essai n'a pas encore écrit le sien, ou un 5e essai interrompu qui ne l'écrira jamais.
    // Ce refus pose le verrou dans les deux cas, sans jamais remplacer un verrou existant :
    // dans le second, rien d'autre ne remettrait le compteur à zéro et l'identifiant serait
    // refusé pour toujours (s17, ADR 021).
    if (essai.verrouilleJusqua == null) {
      await verrouiller(repository, email, maintenant);
    }
    return echec();
  }

  const membre = await repository.trouverMembreParEmail(email);
  const authentifie = await authentifier(membre, motDePasse);
  if (!membre || !authentifie) {
    await verrouillerSiDernierEssai(dependances, email, essai);
    return echec();
  }
  // Purge avant d'ouvrir la session neuve, qui n'est donc jamais concernée (s18, ADR 022).
  // Une panne de base ici fait échouer la connexion, comme toute écriture.
  await repository.purgerApresConnexion(
    membre.entrepriseId,
    maintenant,
    DUREE_VERROU_MS,
  );
  await repository.effacerTentatives(email);
  return { ok: true, valeur: await ouvrirSession(dependances, membre) };
}
