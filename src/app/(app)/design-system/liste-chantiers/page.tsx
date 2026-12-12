// Page JETABLE de vérification du gabarit Liste (leçon DS-04) : les chantiers fictifs de
// docs/design/blocs.html posés sur `GabaritListe`, avec les filtres en pastille, la frise
// en vue supplémentaire et une `CarteListe` remplie emplacement par emplacement. Les
// filtres ne filtrent rien : la page montre la place de chaque élément, pas une règle.
// À SUPPRIMER avec `/design-system`. Aucune donnée d'entreprise n'est lue.
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { FriseChantiers } from "@/components/blocs/frise-chantiers";
import { RechercheListe } from "@/components/blocs/recherche-liste";
import {
  CarteListe,
  CompteurListe,
  GabaritListe,
} from "@/components/gabarits/gabarit-liste";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  AUJOURDHUI_FICTIF,
  CHANTIERS_FICTIFS,
  MOIS_FICTIFS,
} from "../donnees-chantiers";
import { TableauChantiers } from "./tableau-chantiers";

export const metadata: Metadata = {
  title: "Liste des chantiers — vérification (page jetable)",
  robots: { index: false },
};

const ADRESSE = "/design-system/liste-chantiers";

const FILTRES = [
  { valeur: "tous", libelle: "Tous (6)" },
  { valeur: "avenir", libelle: "À venir (2)" },
  { valeur: "encours", libelle: "En cours (1)" },
  { valeur: "termine", libelle: "Terminés (3)" },
];

/** Filtres par statut, en pastille sous l'en-tête. */
function FiltresChantiers() {
  return (
    <ToggleGroup
      type="single"
      defaultValue="tous"
      aria-label="Filtrer les chantiers par statut"
    >
      {FILTRES.map((filtre) => (
        <ToggleGroupItem key={filtre.valeur} value={filtre.valeur}>
          {filtre.libelle}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/** Une seule page de chantiers : précédente et suivante inactives. */
function PagesChantiers() {
  return (
    <Pagination aria-label="Pagination des chantiers">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious inactif />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href={ADRESSE} isActive>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext inactif />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

/** Liste des chantiers fictifs sur le gabarit Liste. */
export default function PageListeChantiers() {
  return (
    <GabaritListe
      titre="Chantiers"
      action={
        <Button type="button">
          <Plus aria-hidden />
          Nouveau chantier
        </Button>
      }
      filtres={<FiltresChantiers />}
      vue={
        <FriseChantiers
          etat="rempli"
          titre="Frise des périodes"
          periode="D'octobre 2026 à janvier 2027"
          mois={MOIS_FICTIFS}
          chantiers={CHANTIERS_FICTIFS}
          aujourdhui={AUJOURDHUI_FICTIF}
        />
      }
      carte={
        <CarteListe
          recherche={
            <RechercheListe
              id="chantiers-recherche"
              action={ADRESSE}
              nom="q"
              libelle="Rechercher un chantier"
            />
          }
          compteur={<CompteurListe>6 chantiers</CompteurListe>}
          contenu={<TableauChantiers chantiers={CHANTIERS_FICTIFS} />}
          piedGauche="Chantiers 1 à 6 sur 6"
          pagination={<PagesChantiers />}
        />
      }
    />
  );
}
