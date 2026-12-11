// Résultat typé d'une commande de service, commun à tous les modules (ADR 019, règle
// `validation-et-erreurs`) : une réussite avec sa valeur, ou une erreur métier avec un
// message par champ. Déplacé tel quel depuis le module `equipe` (s01), pour qu'aucun
// module ne dépende d'un autre domaine pour cet outil.
import type { z } from "zod";

/** Erreur métier renvoyée par un service (règle `validation-et-erreurs`). */
export type ErreurMetier = {
  code: string;
  message: string;
  champs?: Record<string, string>;
};

/** Résultat typé d'une commande du service. */
export type Resultat<T> =
  | { ok: true; valeur: T }
  | { ok: false; erreur: ErreurMetier };

export const SAISIE_INVALIDE = "SAISIE_INVALIDE";

/** Erreur de saisie, avec un message par champ, à partir d'un échec de validation Zod. */
export function erreurDeSaisie(erreur: z.ZodError): ErreurMetier {
  const champs: Record<string, string> = {};
  for (const probleme of erreur.issues) {
    const champ = String(probleme.path[0] ?? "saisie");
    champs[champ] ??= probleme.message;
  }
  return {
    code: SAISIE_INVALIDE,
    message: "La saisie contient des erreurs.",
    champs,
  };
}
