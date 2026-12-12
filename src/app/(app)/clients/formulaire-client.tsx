"use client";
// Formulaire d'une fiche client (s02), commun à la création et à la modification, sur le
// gabarit Formulaire (docs/design-system.md) : les champs du bloc `ChampsClient`, l'erreur
// générale au-dessus, « Enregistrer le client » puis « Annuler » en bas à gauche. L'état de
// l'envoi vit ici, dans le navigateur (`useActionState`) : c'est donc ce composant, et non la
// page serveur, qui pose le gabarit (règle `layout-gabarits`). Après un refus, la saisie
// reste affichée.
import { useActionState } from "react";
import { AlerteFormulaire } from "@/components/blocs/champ-formulaire";
import { ChampsClient } from "@/components/blocs/formulaire-client";
import {
  AnnulerFormulaire,
  GabaritFormulaire,
} from "@/components/gabarits/gabarit-formulaire";
import { Button } from "@/components/ui/button";
import type { EtatClient } from "./actions";

type ActionClient = (
  etat: EtatClient,
  formulaire: FormData,
) => Promise<EtatClient>;

export type ProprietesFormulaireClient = {
  /** Titre de l'écran (« Nouveau client », « Modifier le client … »). */
  titre: string;
  action: ActionClient;
  /** Valeurs de départ : la fiche relue en base, ou des champs vides à la création. */
  valeursInitiales?: Record<string, string>;
};

export function FormulaireClient({
  titre,
  action,
  valeursInitiales = {},
}: ProprietesFormulaireClient) {
  const [etat, envoyer, enCours] = useActionState(action, {});

  return (
    <GabaritFormulaire
      titre={titre}
      action={envoyer}
      enCours={enCours}
      alerte={
        <AlerteFormulaire message={etat.message} testId="erreur-client" />
      }
      champs={
        <ChampsClient
          valeurs={etat.valeurs ?? valeursInitiales}
          erreurs={etat.champs}
          enCours={enCours}
        />
      }
      actionPrincipale={
        <Button
          type="submit"
          enCours={enCours}
          libelleEnCours="Enregistrement…"
          data-testid="bouton-enregistrer"
        >
          Enregistrer le client
        </Button>
      }
      annuler={<AnnulerFormulaire href="/clients" enCours={enCours} />}
    />
  );
}
