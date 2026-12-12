"use client";
// État erreur de la liste des clients (chore crud-corrections) : affiché par Next.js quand la
// lecture de la liste échoue. Même en-tête que la page, et le bloc `ListeClients` dans son
// état `erreur`, dans la carte : un message rassurant, sans aucun détail interne (règle
// `entrees-et-sorties`), et « Réessayer », qui relance la lecture sur place (`retry`).
import { ListeClients } from "@/components/blocs/liste-clients";
import { GabaritListe } from "@/components/gabarits/gabarit-liste";
import { BoutonNouveauClient } from "./bouton-nouveau-client";
import { ADRESSE_LISTE } from "./liste";

export default function ErreurClients({ retry }: { retry: () => void }) {
  return (
    <GabaritListe
      titre="Clients"
      action={<BoutonNouveauClient testId="lien-nouveau-client" />}
      carte={
        <ListeClients
          etat="erreur"
          actionRecherche={ADRESSE_LISTE}
          avecChiffres={false}
          reessayer={retry}
        />
      }
    />
  );
}
