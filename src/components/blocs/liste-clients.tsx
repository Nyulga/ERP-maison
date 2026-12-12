// Bloc « liste paginée avec recherche » des clients (s02, docs/design/blocs.html). Une seule
// propriété `etat` choisit ce qui s'affiche, et chaque état n'exige que ses données :
// `rempli` (tableau et pagination), `vide` (aucun client encore), `sansResultat` (la
// recherche ne trouve rien), `chargement` (colonnes gardées, lignes esquissées) et `erreur`.
// Vide et sans résultat portent l'identifiant `liste-vide` de l'E2E de s02.
import { Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
    | { etat: "erreur"; hrefReessayer?: string }
  );

/** Barre au-dessus du tableau : la recherche à gauche, un complément à droite. */
function Outils({
  proprietes,
  recherche,
  aDroite,
}: {
  proprietes: Commun;
  recherche?: string;
  aDroite?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-3.5 sm:gap-4">
      <RechercheListe
        id={`${proprietes.prefixe ?? "clients"}-recherche`}
        action={proprietes.actionRecherche}
        nom="q"
        valeur={recherche}
        libelle="Rechercher par nom"
      />
      {aDroite}
    </div>
  );
}

/** Pastille grise du nombre total de clients. */
function Compte({ texte }: { texte: string }) {
  return (
    <span className="rounded-full bg-surface-3 px-2.75 py-1 text-note font-semibold text-texte-2">
      {texte}
    </span>
  );
}

/** Contenu de la carte selon l'état reçu. */
function ContenuDeListe(proprietes: ProprietesListeClients) {
  switch (proprietes.etat) {
    case "rempli":
      return (
        <>
          <Outils
            proprietes={proprietes}
            recherche={proprietes.recherche}
            aDroite={
              proprietes.compte ? <Compte texte={proprietes.compte} /> : null
            }
          />
          <TableauClients
            clients={proprietes.clients}
            avecChiffres={proprietes.avecChiffres ?? true}
          />
          <PaginationListe {...proprietes.pagination} />
        </>
      );
    case "vide":
      return (
        <div className="pt-4">
          <EtatVide
            icone={<Users />}
            titre="Aucun client pour l'instant."
            texte="Créez votre premier client pour lui préparer un chantier et un devis."
            actions={proprietes.actions}
            testId="liste-vide"
          />
        </div>
      );
    case "sansResultat":
      return <SansResultat {...proprietes} />;
    case "chargement":
      return <Chargement {...proprietes} />;
    case "erreur":
      return (
        <>
          <Outils proprietes={proprietes} />
          <EtatErreur
            titre="La liste des clients n'a pas pu être chargée."
            texte="Aucune donnée n'est perdue. Réessayez dans un instant."
            hrefReessayer={proprietes.hrefReessayer}
          />
        </>
      );
  }
}

/** La recherche ne trouve rien : la dire, et proposer de l'effacer. */
function SansResultat(
  proprietes: Commun & { recherche: string; hrefEffacer: string },
) {
  return (
    <>
      <Outils proprietes={proprietes} recherche={proprietes.recherche} />
      <EtatVide
        role="status"
        testId="liste-vide"
        titre={`Aucun client ne correspond à « ${proprietes.recherche} ».`}
        texte="Vérifiez l'orthographe, ou cherchez une partie du nom seulement."
        actions={
          <Button asChild variant="outline">
            <Link href={proprietes.hrefEffacer}>Effacer la recherche</Link>
          </Button>
        }
      />
    </>
  );
}

/** Chargement : la recherche reste utilisable, le reste est esquissé. */
function Chargement(proprietes: Commun) {
  return (
    <>
      <AnnonceChargement texte="Chargement des clients…" />
      <Outils
        proprietes={proprietes}
        aDroite={<Skeleton className="h-6.5 w-22.5" />}
      />
      <TableauClientsEsquisse avecChiffres={proprietes.avecChiffres ?? true} />
      <div
        aria-hidden
        className="flex flex-col items-start gap-3 border-t px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
      >
        <Skeleton className="w-35" />
        <Skeleton className="h-9 w-45" />
      </div>
    </>
  );
}

/** Liste des clients d'une entreprise, avec recherche et pagination, dans l'état reçu. */
export function ListeClients(proprietes: ProprietesListeClients) {
  return (
    <Card
      className="overflow-hidden"
      aria-busy={proprietes.etat === "chargement" || undefined}
    >
      <ContenuDeListe {...proprietes} />
    </Card>
  );
}
