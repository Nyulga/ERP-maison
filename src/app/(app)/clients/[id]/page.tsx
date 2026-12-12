// Modification d'une fiche client (s02 AC3) : réservée à une session valide. Le client est
// relu dans l'entreprise de la session ; introuvable ou d'une autre entreprise, la page
// répond « introuvable » sans rien en dire (règle `cloisonnement-et-roles`). Gabarit
// Formulaire, posé par le composant client du formulaire (`../formulaire-client.tsx`).
import { notFound } from "next/navigation";
import { serviceClients } from "@/assemblage/clients-chantiers";
import { exigerSession } from "@/assemblage/session";
import { modifierClient } from "../actions";
import { FormulaireClient } from "../formulaire-client";

export default async function ModifierClient({
  params,
}: PageProps<"/clients/[id]">) {
  const contexte = await exigerSession();
  const { id } = await params;
  const client = await serviceClients.lireClient(contexte, id);
  if (!client) notFound();
  const { nom, email, telephone, rue, codePostal, ville } = client;

  return (
    <FormulaireClient
      titre={`Modifier le client ${nom}`}
      action={modifierClient.bind(null, id)}
      valeursInitiales={{
        nom,
        email,
        telephone: telephone ?? "",
        rue: rue ?? "",
        codePostal: codePostal ?? "",
        ville: ville ?? "",
      }}
    />
  );
}
