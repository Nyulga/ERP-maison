// Schémas Zod des saisies du module `equipe` (règle `validation-et-erreurs`) : appelés par
// le service, jamais par l'écran. L'e-mail est normalisé en minuscules avant toute
// recherche (ADR 018) : `Camille@Example.com` et `camille@example.com` sont un seul compte.
import { z } from "zod";
import type { ErreurMetier } from "./equipe.types";

/** Longueur minimale du mot de passe choisi à l'installation. */
export const LONGUEUR_MIN_MOT_DE_PASSE = 12;

const email = z
  .string({ error: "L'e-mail est obligatoire." })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "L'e-mail n'est pas valide." }));

const texteObligatoire = (message: string) =>
  z.string({ error: message }).trim().min(1, { error: message });

export const schemaConnexion = z.object({
  email,
  motDePasse: z
    .string({ error: "Le mot de passe est obligatoire." })
    .min(1, { error: "Le mot de passe est obligatoire." }),
});

export const schemaInstallation = z.object({
  nomEntreprise: texteObligatoire("Le nom de l'entreprise est obligatoire."),
  nomChef: texteObligatoire("Le nom du chef d'entreprise est obligatoire."),
  email,
  motDePasse: z
    .string({ error: "Le mot de passe est obligatoire." })
    .min(LONGUEUR_MIN_MOT_DE_PASSE, {
      error: `Le mot de passe compte au moins ${LONGUEUR_MIN_MOT_DE_PASSE} caractères.`,
    }),
});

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
