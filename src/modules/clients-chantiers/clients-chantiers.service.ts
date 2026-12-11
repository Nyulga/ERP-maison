// Service du module `clients-chantiers` : création, modification, lecture et liste des
// clients de l'entreprise de la session. Il valide chaque saisie (règle
// `validation-et-erreurs`) et prend l'entreprise du seul contexte de session, jamais de la
// saisie (règle `cloisonnement-et-roles`). Aucune restriction de rôle : les trois rôles de
// bureau tiennent la liste des clients (`docs/stories.md`).
import "server-only";
import {
  type ErreurMetier,
  erreurDeSaisie,
  type Resultat,
} from "@/core/resultat";
import type {
  Client,
  ContexteSession,
  DependancesClients,
  EcritureClient,
  PageDeClients,
} from "./clients-chantiers.types";
import {
  schemaClient,
  schemaIdentifiant,
  schemaRecherche,
} from "./clients-chantiers.validation";

export type ServiceClients = {
  creerClient(
    contexte: ContexteSession,
    saisie: unknown,
  ): Promise<Resultat<Client>>;
  modifierClient(
    contexte: ContexteSession,
    id: string,
    saisie: unknown,
  ): Promise<Resultat<Client>>;
  lireClient(contexte: ContexteSession, id: string): Promise<Client | null>;
  listerClients(
    contexte: ContexteSession,
    recherche: { q?: unknown; page?: unknown },
  ): Promise<PageDeClients>;
};

export const EMAIL_DEJA_UTILISE = "EMAIL_DEJA_UTILISE";
export const CLIENT_INTROUVABLE = "CLIENT_INTROUVABLE";

/** Refus de chaque écriture empêchée par le repository, message en français. */
const REFUS: Record<
  Extract<EcritureClient, { ok: false }>["refus"],
  ErreurMetier
> = {
  "email-deja-utilise": {
    code: EMAIL_DEJA_UTILISE,
    message: "La saisie contient des erreurs.",
    champs: { email: "Un client utilise déjà cet e-mail." },
  },
  "client-introuvable": {
    code: CLIENT_INTROUVABLE,
    message: "Ce client est introuvable.",
  },
};

const versResultat = (ecriture: EcritureClient): Resultat<Client> =>
  ecriture.ok
    ? { ok: true, valeur: ecriture.client }
    : { ok: false, erreur: { ...REFUS[ecriture.refus] } };

export function creerServiceClients({
  repository,
}: DependancesClients): ServiceClients {
  return {
    async creerClient(contexte, saisie) {
      const lecture = schemaClient.safeParse(saisie);
      if (!lecture.success) {
        return { ok: false, erreur: erreurDeSaisie(lecture.error) };
      }
      return versResultat(
        await repository.creer(contexte.entrepriseId, lecture.data),
      );
    },

    async modifierClient(contexte, id, saisie) {
      const lecture = schemaClient.safeParse(saisie);
      if (!lecture.success) {
        return { ok: false, erreur: erreurDeSaisie(lecture.error) };
      }
      // Un identifiant mal formé ne désigne aucun client : refus, sans requête.
      if (!schemaIdentifiant.safeParse(id).success) {
        return versResultat({ ok: false, refus: "client-introuvable" });
      }
      return versResultat(
        await repository.modifier(contexte.entrepriseId, id, lecture.data),
      );
    },

    async lireClient(contexte, id) {
      if (!schemaIdentifiant.safeParse(id).success) return null;
      return repository.lire(contexte.entrepriseId, id);
    },

    listerClients(contexte, recherche) {
      return repository.lister(
        contexte.entrepriseId,
        schemaRecherche.parse(recherche),
      );
    },
  };
}
