// Bloc « lignes du devis » (docs/design/blocs.html) : la carte « Matériel » d'un devis, côté
// entreprise. Une propriété `etat` choisit l'affichage : `rempli` (tableau et boutons
// d'ajout), `vide` (devis neuf : partir d'un ouvrage type), `chargement` (lignes esquissées)
// ou `erreur`. Les boutons d'ajout sont reçus tels quels : le bloc n'appelle rien.
import { Layers } from "lucide-react";
import type { ReactNode } from "react";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BadgeQuantiteModifiee } from "./badge-etat";
import { AnnonceChargement, EtatErreur, EtatVide } from "./etats-de-bloc";
import {
  type LigneDevis,
  TableauLignesDevis,
  TableauLignesDevisEsquisse,
} from "./tableau-lignes-devis";

type Commun = {
  /** Titre de la carte (« Matériel »). */
  titre: string;
};

export type ProprietesLignesDevis = Commun &
  (
    | {
        etat: "rempli";
        lignes: LigneDevis[];
        /** Origine des lignes (« Depuis l'ouvrage « Salle de réunion visio 12 places » »). */
        source?: string;
        /** Résumé des quantités changées (« 2 quantités modifiées à la main »). */
        resumeModifications?: string;
        /** Boutons du pied (« Ajouter un produit du catalogue », « Ajouter une ligne libre »). */
        actions?: ReactNode;
      }
    | {
        etat: "vide";
        /** Boutons pour remplir le devis. */
        actions?: ReactNode;
      }
    | { etat: "chargement" }
    | { etat: "erreur"; source?: string; hrefReessayer?: string }
  );

/** En-tête de la carte, avec le résumé des modifications à droite s'il y en a. */
function Entete({
  titre,
  description,
  resume,
}: {
  titre: string;
  description?: string;
  resume?: string;
}) {
  return (
    <CardHeader>
      <CardTitle>{titre}</CardTitle>
      {description ? <CardDescription>{description}</CardDescription> : null}
      {resume ? (
        <CardAction>
          <BadgeQuantiteModifiee libelle={resume} />
        </CardAction>
      ) : null}
    </CardHeader>
  );
}

/** Chargement : en-tête, lignes et boutons esquissés. */
function Chargement() {
  return (
    <>
      <AnnonceChargement texte="Chargement des lignes du devis…" />
      <div
        aria-hidden
        className="flex w-85 flex-col gap-2.5 px-5 pt-4.5 pb-3.5"
      >
        <Skeleton className="h-4 w-22.5" />
        <Skeleton className="w-75" />
      </div>
      <TableauLignesDevisEsquisse />
      <CardFooter aria-hidden>
        <Skeleton className="h-9 w-62.5" />
        <Skeleton className="h-9 w-50" />
      </CardFooter>
    </>
  );
}

/** Contenu de la carte selon l'état reçu. */
function ContenuDesLignes(proprietes: ProprietesLignesDevis) {
  switch (proprietes.etat) {
    case "rempli":
      return (
        <>
          <Entete
            titre={proprietes.titre}
            description={proprietes.source}
            resume={proprietes.resumeModifications}
          />
          <TableauLignesDevis lignes={proprietes.lignes} />
          {proprietes.actions ? (
            <CardFooter>{proprietes.actions}</CardFooter>
          ) : null}
        </>
      );
    case "vide":
      return (
        <>
          <Entete
            titre={proprietes.titre}
            description="Aucune ligne pour l'instant"
          />
          <EtatVide
            icone={<Layers />}
            titre="Partez d'un ouvrage type."
            texte="L'ouvrage remplit le matériel et le temps de pose d'un coup ; vous ajustez ensuite les quantités."
            actions={proprietes.actions}
          />
        </>
      );
    case "chargement":
      return <Chargement />;
    case "erreur":
      return (
        <>
          <Entete titre={proprietes.titre} description={proprietes.source} />
          <EtatErreur
            titre="Les lignes du devis n'ont pas pu être chargées."
            texte="Ce qui était enregistré n'est pas perdu. Réessayez dans un instant."
            hrefReessayer={proprietes.hrefReessayer}
          />
        </>
      );
  }
}

/** Lignes d'un devis avec prix d'achat et marges : réservé aux écrans de l'entreprise. */
export function LignesDevis(proprietes: ProprietesLignesDevis) {
  return (
    <Card
      className="overflow-hidden"
      aria-busy={proprietes.etat === "chargement" || undefined}
    >
      <ContenuDesLignes {...proprietes} />
    </Card>
  );
}
