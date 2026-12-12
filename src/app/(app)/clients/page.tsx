// Liste des clients (s02 AC1, AC4) : réservée à une session valide, relue en base à chaque
// requête ; recherche par nom (`?q=`, sans casse ni accents) et pages de 50 (`?page=`).
// Seuls les clients de l'entreprise de la session y figurent. Gabarit Liste et bloc
// `ListeClients` du design system (docs/design-system.md).
import { Plus } from "lucide-react";
import Link from "next/link";
import { serviceClients } from "@/assemblage/clients-chantiers";
import { exigerSession } from "@/assemblage/session";
import { ListeClients } from "@/components/blocs/liste-clients";
import { GabaritListe } from "@/components/gabarits/gabarit-liste";
import { Button } from "@/components/ui/button";
import { proprietesDeLaListe } from "./liste";

/** Bouton « Nouveau client » : l'action principale de l'en-tête, et celle de la liste vide. */
function NouveauClient({ testId }: { testId?: string }) {
  return (
    <Button asChild>
      <Link href="/clients/nouveau" data-testid={testId}>
        <Plus aria-hidden />
        Nouveau client
      </Link>
    </Button>
  );
}

export default async function Clients({ searchParams }: PageProps<"/clients">) {
  const contexte = await exigerSession();
  const { q, page } = await searchParams;
  const liste = await serviceClients.listerClients(contexte, { q, page });
  const recherche = typeof q === "string" ? q.trim() : "";

  return (
    <GabaritListe
      titre="Clients"
      action={<NouveauClient testId="lien-nouveau-client" />}
      carte={
        <ListeClients
          {...proprietesDeLaListe(liste, recherche, <NouveauClient />)}
        />
      }
    />
  );
}
