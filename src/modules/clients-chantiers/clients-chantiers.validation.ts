// Schémas Zod des saisies du module `clients-chantiers` (règle `validation-et-erreurs`) :
// appelés par le service, jamais par l'écran. Nom et e-mail obligatoires ; téléphone et
// adresse facultatifs, un champ laissé vide devient `null`. L'e-mail est rangé en
// minuscules, comme celui d'un membre (ADR 018) : il est unique dans l'entreprise, sans
// casse (décision du PO, s02).
import { z } from "zod";

const texteFacultatif = z
  .string()
  .trim()
  .nullish()
  .transform((texte) => texte || null);

export const schemaClient = z.object({
  nom: z
    .string({ error: "Le nom est obligatoire." })
    .trim()
    .min(1, { error: "Le nom est obligatoire." }),
  email: z
    .string({ error: "L'e-mail est obligatoire." })
    .trim()
    .toLowerCase()
    .min(1, { error: "L'e-mail est obligatoire." })
    .pipe(z.email({ error: "L'e-mail n'est pas valide." })),
  telephone: texteFacultatif,
  rue: texteFacultatif,
  codePostal: texteFacultatif,
  ville: texteFacultatif,
});

/** Identifiant d'un client venu de l'URL : un uuid, sinon le client est introuvable. */
export const schemaIdentifiant = z.guid();

/**
 * Paramètres de la liste venus de l'URL (`?q=`, `?page=`) : une valeur absente ou
 * invalide retombe sur la liste entière, en première page, sans erreur.
 */
export const schemaRecherche = z.object({
  q: z.string().trim().catch(""),
  page: z.coerce.number().int().min(1).catch(1),
});
