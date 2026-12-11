"use client";
// Formulaire d'une fiche client (s02), commun à la création et à la modification : chaque
// champ a son label, son erreur reliée et annoncée ; nom et e-mail sont obligatoires
// (règle `formulaires-accessibles`). Après un refus, la saisie reste affichée. Sans style
// jusqu'au design system (ADR 017).
import { useActionState } from "react";
import type { EtatClient } from "./actions";

type ActionClient = (
  etat: EtatClient,
  formulaire: FormData,
) => Promise<EtatClient>;

type ProprietesChamp = {
  nom: string;
  libelle: string;
  testId: string;
  valeur: string;
  erreur?: string;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  requis?: boolean;
};

/** Un champ, son label relié, et son erreur reliée (`aria-describedby`) et annoncée. */
function Champ({
  nom,
  libelle,
  testId,
  valeur,
  erreur,
  type = "text",
  autoComplete,
  requis = false,
}: ProprietesChamp) {
  const idErreur = `${nom}-erreur`;
  return (
    <div>
      <label htmlFor={nom}>
        {libelle}
        {requis && " (obligatoire)"}
      </label>
      <input
        id={nom}
        name={nom}
        type={type}
        autoComplete={autoComplete}
        defaultValue={valeur}
        required={requis}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? idErreur : undefined}
        data-testid={testId}
      />
      {erreur && (
        <p id={idErreur} role="alert">
          {erreur}
        </p>
      )}
    </div>
  );
}

export type ProprietesFormulaireClient = {
  action: ActionClient;
  /** Valeurs de départ : la fiche relue en base, ou des champs vides à la création. */
  valeursInitiales?: Record<string, string>;
};

export function FormulaireClient({
  action,
  valeursInitiales = {},
}: ProprietesFormulaireClient) {
  const [etat, envoyer, enCours] = useActionState(action, {});
  const valeurs = etat.valeurs ?? valeursInitiales;
  const champ = (nom: string) => ({
    nom,
    valeur: valeurs[nom] ?? "",
    erreur: etat.champs?.[nom],
  });

  return (
    <form action={envoyer} noValidate>
      <p role="alert" data-testid="erreur-client">
        {etat.message}
      </p>
      <Champ
        {...champ("nom")}
        libelle="Nom"
        testId="champ-nom"
        autoComplete="organization"
        requis
      />
      <Champ
        {...champ("email")}
        libelle="E-mail"
        testId="champ-email"
        type="email"
        autoComplete="email"
        requis
      />
      <Champ
        {...champ("telephone")}
        libelle="Téléphone"
        testId="champ-telephone"
        type="tel"
        autoComplete="tel"
      />
      <Champ
        {...champ("rue")}
        libelle="Rue"
        testId="champ-rue"
        autoComplete="street-address"
      />
      <Champ
        {...champ("codePostal")}
        libelle="Code postal"
        testId="champ-code-postal"
        autoComplete="postal-code"
      />
      <Champ
        {...champ("ville")}
        libelle="Ville"
        testId="champ-ville"
        autoComplete="address-level2"
      />
      <button type="submit" disabled={enCours} data-testid="bouton-enregistrer">
        Enregistrer
      </button>
    </form>
  );
}
