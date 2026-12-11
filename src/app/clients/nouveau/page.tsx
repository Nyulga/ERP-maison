// Création d'une fiche client (s02 AC1, AC2) : réservée à une session valide. Sans style
// jusqu'au design system (ADR 017).
import Link from "next/link";
import { exigerSession } from "@/assemblage/session";
import { creerClient } from "../actions";
import { FormulaireClient } from "../formulaire-client";

export default async function NouveauClient() {
  await exigerSession();
  return (
    <main>
      <p>
        <Link href="/clients">Retour à la liste des clients</Link>
      </p>
      <h1>Nouveau client</h1>
      <FormulaireClient action={creerClient} />
    </main>
  );
}
