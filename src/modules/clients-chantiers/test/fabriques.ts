// Fabriques des données de test du module `clients-chantiers` : chaque fabrique renvoie un
// objet valide et fictif, le test passe ce qui compte pour lui (règle `donnees-de-test`).
import type { ContexteSession, SaisieClient } from "../clients-chantiers.types";

/** Fiche fictive complète : tous les champs remplis, d'une seule source. */
const FICHE_DE_DEMO = {
  nom: "Atelier Démo",
  email: "atelier@example.com",
  telephone: "01 23 45 67 89",
  rue: "1 rue de la Démo",
  codePostal: "69001",
  ville: "Lyon",
} satisfies Record<keyof SaisieClient, string>;

/** Client valide, tel que le repository le reçoit après validation. */
export function unClient(surcharges: Partial<SaisieClient> = {}): SaisieClient {
  return { ...FICHE_DE_DEMO, ...surcharges };
}

/** Saisie du formulaire client, telle que l'action serveur la passe au service. */
export function uneSaisieClient(
  surcharges: Record<string, string> = {},
): Record<string, string> {
  return { ...FICHE_DE_DEMO, ...surcharges };
}

/** Contexte de session d'une secrétaire de l'entreprise donnée. */
export function unContexte(entrepriseId = "entreprise-a"): ContexteSession {
  return {
    membreId: "membre-a",
    entrepriseId,
    nom: "Dominique Démo",
    role: "secretaire",
  };
}
