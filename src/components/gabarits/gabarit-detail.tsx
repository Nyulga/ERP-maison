// Gabarit « Détail » (fiche client, fiche chantier), tel que validé par le PO dans
// docs/design-system.md, « Layout and page templates » (leçon DS-04). Des emplacements
// nommés, aucun contenu métier : lien de retour en haut à gauche, carte d'identité
// (monogramme, titre, méta à gauche ; actions à droite, la principale tout à droite), une
// rangée de chiffres clés, puis des sections titrées, chacune avec son propre état vide.
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { TitreDePage } from "./titre-de-page";

export type ProprietesGabaritDetail = {
  /** Retour à la liste, en haut à gauche (« Tous les clients »). */
  retour: { href: string; libelle: string };
  /** Monogramme de la fiche (grand avatar d'initiales). */
  monogramme: ReactNode;
  /** Titre de la fiche, en `h1`. */
  titre: string;
  /** Méta sous le titre : dates, coordonnées. */
  meta?: ReactNode;
  /** Actions secondaires, à droite, avant la principale (« Modifier »). */
  actionsSecondaires?: ReactNode;
  /** Action principale, tout à droite (« Nouveau devis »). */
  actionPrincipale?: ReactNode;
  /** Rangée de chiffres clés : des cartes d'indicateur, trois par ligne. */
  chiffres?: ReactNode;
  /** Les sections titrées de la fiche (`SectionDetail`). */
  sections?: ReactNode;
};

/** Lien de retour vers la liste. */
function LienRetour({ href, libelle }: ProprietesGabaritDetail["retour"]) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 self-start text-detail font-bold text-marque-texte no-underline hover:underline"
    >
      <ChevronLeft aria-hidden className="size-4" />
      {libelle}
    </Link>
  );
}

/** Carte d'identité : qui est la fiche, et ce qu'on peut en faire. */
function CarteIdentite(proprietes: ProprietesGabaritDetail) {
  const aDesActions =
    proprietes.actionsSecondaires || proprietes.actionPrincipale;
  return (
    <Card className="flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:gap-5.5 sm:p-6">
      {proprietes.monogramme}
      <div className="w-full min-w-0 flex-1">
        <TitreDePage>{proprietes.titre}</TitreDePage>
        {proprietes.meta ? (
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-tableau leading-5 text-texte-2">
            {proprietes.meta}
          </div>
        ) : null}
      </div>
      {aDesActions ? (
        <div className="flex flex-wrap gap-2.5">
          {proprietes.actionsSecondaires}
          {proprietes.actionPrincipale}
        </div>
      ) : null}
    </Card>
  );
}

/** Écran de détail : retour, identité, chiffres clés, puis les sections. */
export function GabaritDetail(proprietes: ProprietesGabaritDetail) {
  return (
    <div className="flex flex-col gap-5">
      <LienRetour {...proprietes.retour} />
      <CarteIdentite {...proprietes} />
      {proprietes.chiffres ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {proprietes.chiffres}
        </div>
      ) : null}
      {proprietes.sections}
    </div>
  );
}

export type ProprietesSectionDetail = {
  /** Titre de la section, en `h2` (« Chantiers », « Devis »). */
  titre: string;
  /** Identifiant du titre, unique dans la page, pour nommer la section. */
  id: string;
  /** Action de la section, à droite du titre. */
  action?: ReactNode;
  /** Une grille de cartes, un tableau dans une carte, ou l'état vide de la section. */
  contenu: ReactNode;
};

/** Une section titrée de la fiche. */
export function SectionDetail({
  titre,
  id,
  action,
  contenu,
}: ProprietesSectionDetail) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="text-intertitre font-bold tracking-[-0.01em]">
          {titre}
        </h2>
        {action}
      </div>
      {contenu}
    </section>
  );
}
