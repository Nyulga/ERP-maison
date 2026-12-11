"use client";
// Formulaire de connexion (s01) : e-mail et mot de passe, erreurs reliées à leur champ et
// annoncées (règle `formulaires-accessibles`). Sans style jusqu'au cours DS-06 (ADR 017).
import { useActionState } from "react";
import { type EtatConnexion, seConnecter } from "./actions";

const ETAT_INITIAL: EtatConnexion = {};

export function FormulaireConnexion() {
  const [etat, action, enCours] = useActionState(seConnecter, ETAT_INITIAL);
  const erreurEmail = etat.champs?.email;
  const erreurMotDePasse = etat.champs?.motDePasse;

  return (
    <form action={action} noValidate>
      <p role="alert" data-testid="erreur-connexion">
        {etat.message}
      </p>
      <div>
        <label htmlFor="email">E-mail</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          aria-invalid={erreurEmail ? true : undefined}
          aria-describedby={erreurEmail ? "email-erreur" : undefined}
          data-testid="champ-email"
        />
        {erreurEmail && (
          <p id="email-erreur" role="alert">
            {erreurEmail}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="motDePasse">Mot de passe</label>
        <input
          id="motDePasse"
          name="motDePasse"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={erreurMotDePasse ? true : undefined}
          aria-describedby={
            erreurMotDePasse ? "mot-de-passe-erreur" : undefined
          }
          data-testid="champ-mot-de-passe"
        />
        {erreurMotDePasse && (
          <p id="mot-de-passe-erreur" role="alert">
            {erreurMotDePasse}
          </p>
        )}
      </div>
      <button type="submit" disabled={enCours} data-testid="bouton-connexion">
        Se connecter
      </button>
    </form>
  );
}
