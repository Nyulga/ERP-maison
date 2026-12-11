"use server";
// Actions serveur des fiches client (s02) : vérifient la session, transmettent la saisie au
// service `clients-chantiers` et reviennent à la liste ; sinon renvoient le refus à
// afficher, avec la saisie pour la garder à l'écran. Aucune validation ici : le service
// s'en charge (règle `flux-et-formulaires`). L'entreprise vient de la session, jamais du
// formulaire (règle `cloisonnement-et-roles`).
import { redirect } from "next/navigation";
import { serviceClients } from "@/assemblage/clients-chantiers";
import { exigerSession } from "@/assemblage/session";
import type { Resultat } from "@/core/resultat";

/** Champs du formulaire client, dans l'ordre de lecture. */
const CHAMPS = ["nom", "email", "telephone", "rue", "codePostal", "ville"];

/** Ce que le formulaire affiche après un refus : messages, et la saisie à garder. */
export type EtatClient = {
  message?: string;
  champs?: Record<string, string>;
  valeurs?: Record<string, string>;
};

/** La saisie du formulaire, champ par champ, sans rien d'autre (pas d'entreprise). */
function lireSaisie(formulaire: FormData): Record<string, string> {
  return Object.fromEntries(
    CHAMPS.map((champ) => [champ, String(formulaire.get(champ) ?? "")]),
  );
}

/** Retour à la liste après une écriture réussie ; sinon le refus et la saisie. */
function apresEcriture(
  resultat: Resultat<unknown>,
  valeurs: Record<string, string>,
): EtatClient {
  if (resultat.ok) redirect("/clients");
  const { message, champs } = resultat.erreur;
  return { message, champs, valeurs };
}

export async function creerClient(
  _etat: EtatClient,
  formulaire: FormData,
): Promise<EtatClient> {
  const contexte = await exigerSession();
  const valeurs = lireSaisie(formulaire);
  return apresEcriture(
    await serviceClients.creerClient(contexte, valeurs),
    valeurs,
  );
}

/** Modification de la fiche `id` (lié par la page) : l'entreprise reste celle de la session. */
export async function modifierClient(
  id: string,
  _etat: EtatClient,
  formulaire: FormData,
): Promise<EtatClient> {
  const contexte = await exigerSession();
  const valeurs = lireSaisie(formulaire);
  return apresEcriture(
    await serviceClients.modifierClient(contexte, id, valeurs),
    valeurs,
  );
}
