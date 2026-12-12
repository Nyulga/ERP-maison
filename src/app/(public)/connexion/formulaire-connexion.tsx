"use client";
// Formulaire de connexion (s01) : branche l'action serveur `seConnecter` sur le bloc
// `FormulaireConnexion` du design system (gabarit Public, docs/design-system.md). L'état de
// l'envoi vit ici (`useActionState`) : le refus commun en alerte, les erreurs de saisie sous
// leur champ, l'e-mail saisi gardé après un refus, le bouton occupé pendant l'envoi.
import { useActionState } from "react";
import { FormulaireConnexion as CarteConnexion } from "@/components/blocs/formulaire-connexion";
import { type EtatConnexion, seConnecter } from "./actions";

const ETAT_INITIAL: EtatConnexion = {};

export function FormulaireConnexion() {
  const [etat, action, enCours] = useActionState(seConnecter, ETAT_INITIAL);

  return (
    <CarteConnexion
      action={action}
      erreur={etat.message}
      erreurs={etat.champs}
      email={etat.email}
      enCours={enCours}
    />
  );
}
