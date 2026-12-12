// Bloc « liste paginée avec recherche » des clients (s02, docs/design/blocs.html). Une seule
// propriété `etat` choisit ce qui s'affiche, et chaque état n'exige que ses données :
// `rempli` (tableau et pagination), `vide` (aucun client encore), `sansResultat` (la
// recherche ne trouve rien), `chargement` (colonnes gardées, lignes esquissées) et `erreur`.
// Vide et sans résultat portent l'identifiant `liste-vide` de l'E2E de s02. La carte, sa
// barre d'outils, le compteur et le pied viennent du gabarit Liste (`CarteListe`) : le bloc
// ne fournit que ce qui va dans chaque emplacement.
import { Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  CarteListe,
  CompteurListe,
  type ProprietesCarteListe,
} from "@/components/gabarits/gabarit-liste";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AnnonceChargement, EtatErreur, EtatVide } from "./etats-de-bloc";
import {
  PaginationListe,
  type ProprietesPaginationListe,
} from "./pagination-liste";
import { RechercheListe } from "./recherche-liste";
import {
  type LigneClient,
  TableauClients,
  TableauClientsEsquisse,
} from "./tableau-clients";

type Commun = {
  /** Adresse de la liste, où part la recherche (paramètre `q`). */
  actionRecherche: string;
  /** Préfixe des identifiants, pour poser plusieurs listes dans une page. */
  prefixe?: string;
  /**
   * Colonnes « Chantiers » et « Devis en cours » (vrai par défaut) ; faux tant que le produit
   * ne connaît ni chantiers ni devis (s02), pour ne jamais afficher un chiffre inventé.
   */
  avecChiffres?: boolean;
};

export type ProprietesListeClients = Commun &
  (
    | {
        etat: "rempli";
        clients: LigneClient[];
        /** Nombre total, déjà écrit (« 47 clients ») ; absent quand il n'est pas connu. */
        compte?: string;
        recherche?: string;
        pagination: ProprietesPaginationListe;
      }
    | {
        etat: "vide";
        /** Bouton « Nouveau client ». */
        actions?: ReactNode;
      }
    | { etat: "sansResultat"; recherche: string; hrefEffacer: string }
    | { etat: "chargement" }
    | {
        etat: "erreur";
        hrefReessayer?: string;
        /** Relance sur place (`retry` d'un `error.tsx`) ; l'emporte sur `hrefReessayer`. */
        reessayer?: () => void;
      }
  );

/** Champ de recherche de la carte, en haut à gauche. */
function Recherche({
  proprietes,
  recherche,
}: {
  proprietes: Commun;
  recherche?: string;
}) {
  return (
    <RechercheListe
      id={`${proprietes.prefixe ?? "clients"}-recherche`}
      action={proprietes.actionRecherche}
      nom="q"
      valeur={recherche}
      libelle="Rechercher par nom"
    />
  );
}

/** Emplacements de la carte selon l'état reçu (`CarteListe`, gabarit Liste). */
function EmplacementsDeListe(
  proprietes: ProprietesListeClients,
): ProprietesCarteListe {
  switch (proprietes.etat) {
    case "rempli":
      return {
        recherche: (
          <Recherche proprietes={proprietes} recherche={proprietes.recherche} />
        ),
        compteur: proprietes.compte ? (
          <CompteurListe>{proprietes.compte}</CompteurListe>
        ) : null,
        contenu: (
          <TableauClients
            clients={proprietes.clients}
            avecChiffres={proprietes.avecChiffres ?? true}
          />
        ),
        piedGauche: <p>{proprietes.pagination.resume}</p>,
        pagination: <PaginationListe {...proprietes.pagination} />,
      };
    case "vide":
      return { contenu: <Vide actions={proprietes.actions} /> };
    case "sansResultat":
      return {
        recherche: (
          <Recherche proprietes={proprietes} recherche={proprietes.recherche} />
        ),
        contenu: (
          <SansResultat
            hrefEffacer={proprietes.hrefEffacer}
            recherche={proprietes.recherche}
          />
        ),
      };
    case "chargement":
      return chargement(proprietes);
    case "erreur":
      return {
        recherche: <Recherche proprietes={proprietes} />,
        contenu: (
          <EtatErreur
            titre="La liste des clients n'a pas pu être chargée."
            texte="Aucune donnée n'est perdue. Réessayez dans un instant."
            hrefReessayer={proprietes.hrefReessayer}
            reessayer={proprietes.reessayer}
          />
        ),
      };
  }
}

/** Aucun client encore : le dire, et proposer d'en créer un. */
function Vide({ actions }: { actions?: ReactNode }) {
  return (
    <div className="pt-4">
      <EtatVide
        icone={<Users />}
        titre="Aucun client pour l'instant."
        texte="Créez votre premier client pour lui préparer un chantier et un devis."
        actions={actions}
        testId="liste-vide"
      />
    </div>
  );
}

/** La recherche ne trouve rien : la dire, et proposer de l'effacer. */
function SansResultat({
  recherche,
  hrefEffacer,
}: {
  recherche: string;
  hrefEffacer: string;
}) {
  return (
    <EtatVide
      role="status"
      testId="liste-vide"
      titre={`Aucun client ne correspond à « ${recherche} ».`}
      texte="Vérifiez l'orthographe, ou cherchez une partie du nom seulement."
      actions={
        <Button asChild variant="outline">
          <Link href={hrefEffacer}>Effacer la recherche</Link>
        </Button>
      }
    />
  );
}

/** Chargement : la recherche reste utilisable, le reste est esquissé. */
function chargement(proprietes: Commun): ProprietesCarteListe {
  return {
    recherche: <Recherche proprietes={proprietes} />,
    compteur: <Skeleton className="h-6.5 w-22.5" />,
    contenu: (
      <>
        <AnnonceChargement texte="Chargement des clients…" />
        <TableauClientsEsquisse
          avecChiffres={proprietes.avecChiffres ?? true}
        />
      </>
    ),
    piedGauche: <Skeleton className="w-35" />,
    pagination: <Skeleton className="h-9 w-45" />,
    occupee: true,
  };
}

/** Liste des clients d'une entreprise, avec recherche et pagination, dans l'état reçu. */
export function ListeClients(proprietes: ProprietesListeClients) {
  return <CarteListe {...EmplacementsDeListe(proprietes)} />;
}
