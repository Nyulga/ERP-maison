// Création d'une fiche client (s02 AC1, AC2) : réservée à une session valide. Gabarit
// Formulaire, posé par le composant client du formulaire (`../formulaire-client.tsx`).
import { exigerSession } from "@/assemblage/session";
import { creerClient } from "../actions";
import { FormulaireClient } from "../formulaire-client";

export default async function NouveauClient() {
  await exigerSession();
  return <FormulaireClient titre="Nouveau client" action={creerClient} />;
}
