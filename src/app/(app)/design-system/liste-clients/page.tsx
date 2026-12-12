// Page JETABLE de vérification du gabarit Liste (leçon DS-04) : la liste des clients posée
// sur `GabaritListe`, avec le bloc `ListeClients` comme carte et les clients fictifs de
// docs/design/blocs.html. `?etat=` montre la carte dans un autre état (`vide`,
// `sansResultat`, `chargement`, `erreur`) : l'en-tête reste, l'état prend la place du
// tableau. À SUPPRIMER avec `/design-system`. Aucune donnée d'entreprise n'est lue.
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ListeClients,
  type ProprietesListeClients,
} from "@/components/blocs/liste-clients";
import { GabaritListe } from "@/components/gabarits/gabarit-liste";
import { Button } from "@/components/ui/button";
import { CLIENTS_FICTIFS, PAGINATION_FICTIVE } from "../donnees-clients";

export const metadata: Metadata = {
  title: "Liste des clients — vérification (page jetable)",
  robots: { index: false },
};

const ADRESSE = "/design-system/liste-clients";

/** Bouton « Nouveau client », mené vers la vraie création de fiche. */
const NOUVEAU_CLIENT = (
  <Button asChild>
    <Link href="/clients/nouveau">
      <Plus aria-hidden />
      Nouveau client
    </Link>
  </Button>
);

/** La carte remplie, état montré par défaut. */
const REMPLI: ProprietesListeClients = {
  etat: "rempli",
  actionRecherche: ADRESSE,
  clients: CLIENTS_FICTIFS,
  compte: "47 clients",
  pagination: PAGINATION_FICTIVE,
};

/** Les autres états de la carte, choisis par `?etat=`, avec des données fictives. */
const AUTRES_ETATS = new Map<string, ProprietesListeClients>([
  ["vide", { etat: "vide", actionRecherche: ADRESSE, actions: NOUVEAU_CLIENT }],
  [
    "sansResultat",
    {
      etat: "sansResultat",
      actionRecherche: ADRESSE,
      recherche: "morrel",
      hrefEffacer: ADRESSE,
    },
  ],
  ["chargement", { etat: "chargement", actionRecherche: ADRESSE }],
  [
    "erreur",
    { etat: "erreur", actionRecherche: ADRESSE, hrefReessayer: ADRESSE },
  ],
]);

/** Liste des clients fictifs sur le gabarit Liste. */
export default async function PageListeClients({
  searchParams,
}: PageProps<"/design-system/liste-clients">) {
  const { etat } = await searchParams;
  const proprietes = AUTRES_ETATS.get(String(etat)) ?? REMPLI;
  return (
    <GabaritListe
      titre="Clients"
      action={NOUVEAU_CLIENT}
      carte={<ListeClients {...proprietes} />}
    />
  );
}
