// Liste des clients (s02 AC1, AC4) : réservée à une session valide, relue en base à chaque
// requête ; recherche par nom (`?q=`, sans casse ni accents) et pages de 50 (`?page=`).
// Seuls les clients de l'entreprise de la session y figurent. Gabarit Liste et bloc
// `ListeClients` du design system (docs/design-system.md). Dans le groupe `(liste)` (aucune
// adresse ne change) pour que ses états chargement (`loading.tsx`) et erreur (`error.tsx`) ne
// valent que pour la liste, pas pour la création ni la modification d'un client.
import { cookies } from "next/headers";
import { serviceClients } from "@/assemblage/clients-chantiers";
import { exigerSession } from "@/assemblage/session";
import { ListeClients } from "@/components/blocs/liste-clients";
import { GabaritListe } from "@/components/gabarits/gabarit-liste";
import { NOM_TEMOIN_ENREGISTREMENT } from "../temoin-enregistrement";
import { BoutonNouveauClient } from "./bouton-nouveau-client";
import { proprietesDeLaListe } from "./liste";
import { MessageEnregistrement } from "./message-enregistrement";

export default async function Clients({ searchParams }: PageProps<"/clients">) {
  const contexte = await exigerSession();
  const { q, page } = await searchParams;
  const liste = await serviceClients.listerClients(contexte, { q, page });
  const recherche = typeof q === "string" ? q.trim() : "";
  const enregistre = (await cookies()).has(NOM_TEMOIN_ENREGISTREMENT);

  return (
    <GabaritListe
      titre="Clients"
      action={<BoutonNouveauClient testId="lien-nouveau-client" />}
      alerte={enregistre ? <MessageEnregistrement /> : null}
      carte={
        <ListeClients
          {...proprietesDeLaListe(liste, recherche, <BoutonNouveauClient />)}
        />
      }
    />
  );
}
