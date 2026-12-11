"use server";
// Action serveur de la connexion : transmet la saisie au service `equipe`, pose le cookie
// de la session ouverte et mène à l'accueil ; sinon renvoie le refus à afficher. Aucune
// validation ici : le service s'en charge (règle `flux-et-formulaires`).
import { redirect } from "next/navigation";
import { serviceEquipe } from "@/assemblage/equipe";
import { poserCookieSession } from "@/assemblage/session";

/** Ce que le formulaire affiche après un refus : un message, et un message par champ. */
export type EtatConnexion = {
  message?: string;
  champs?: Record<string, string>;
};

export async function seConnecter(
  _etat: EtatConnexion,
  formulaire: FormData,
): Promise<EtatConnexion> {
  const resultat = await serviceEquipe.seConnecter({
    email: formulaire.get("email"),
    motDePasse: formulaire.get("motDePasse"),
  });
  if (!resultat.ok) {
    return {
      message: resultat.erreur.message,
      champs: resultat.erreur.champs,
    };
  }
  await poserCookieSession(resultat.valeur);
  redirect("/");
}
