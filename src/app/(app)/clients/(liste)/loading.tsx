// État chargement de la liste des clients (chore crud-corrections) : affiché par Next.js
// pendant que la page relit la liste en base. Même en-tête que la page, et le bloc
// `ListeClients` dans son état `chargement` : la recherche reste, le tableau est esquissé.
import { ListeClients } from "@/components/blocs/liste-clients";
import { GabaritListe } from "@/components/gabarits/gabarit-liste";
import { BoutonNouveauClient } from "./bouton-nouveau-client";
import { ADRESSE_LISTE } from "./liste";

export default function ChargementClients() {
  return (
    <GabaritListe
      titre="Clients"
      action={<BoutonNouveauClient testId="lien-nouveau-client" />}
      carte={
        <ListeClients
          etat="chargement"
          actionRecherche={ADRESSE_LISTE}
          avecChiffres={false}
        />
      }
    />
  );
}
