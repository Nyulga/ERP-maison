// Gabarit « Liste » (clients, chantiers, devis), tel que validé par le PO dans
// docs/design-system.md, « Layout and page templates » (leçon DS-04). Des emplacements
// nommés, aucun contenu métier : le gabarit impose la place de chaque élément, la page les
// remplit. En-tête (titre à gauche, action principale à droite), le message d'une action
// réussie, filtres en pastille dessous, une vue en plus éventuelle (la frise des chantiers),
// puis la carte de la liste.
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { TitreDePage } from "./titre-de-page";

export type ProprietesGabaritListe = {
  /** Titre de l'écran, posé en `h1` à gauche (« Clients »). */
  titre: string;
  /** Action principale, en haut à droite (« Nouveau client »). Jamais dans la barre du haut. */
  action?: ReactNode;
  /**
   * Message de la page, sous l'en-tête : le retour d'une action réussie (`Alert` `succes`,
   * « Le client est enregistré. »). Jamais une erreur de chargement, qui va dans la carte.
   */
  alerte?: ReactNode;
  /** Filtres en pastille, sous l'en-tête, à gauche (« Tous (6) · À venir (2) »…). */
  filtres?: ReactNode;
  /** Vue en plus, entre les filtres et la carte de la liste (frise des chantiers). */
  vue?: ReactNode;
  /**
   * La carte de la liste : `CarteListe`, remplie par la page ou par un bloc de liste qui la pose
   * lui-même (`ListeClients`, qui y place ses états vide, sans résultat, chargement, erreur).
   */
  carte: ReactNode;
};

/** Écran de liste : en-tête, filtres, vue en plus, puis la carte de la liste. */
export function GabaritListe({
  titre,
  action,
  alerte,
  filtres,
  vue,
  carte,
}: ProprietesGabaritListe) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
        <TitreDePage>{titre}</TitreDePage>
        {action ? <div className="flex flex-wrap gap-2.5">{action}</div> : null}
      </div>
      {alerte}
      {filtres ? (
        <div className="max-w-full self-start overflow-x-auto">{filtres}</div>
      ) : null}
      {vue}
      {carte}
    </div>
  );
}

export type ProprietesCarteListe = {
  /**
   * Recherche, en haut à gauche de la carte. Absente (avec le compteur) quand il n'y a rien à
   * chercher, la liste étant vide : la barre d'outils disparaît alors.
   */
  recherche?: ReactNode;
  /** Compteur, en haut à droite (« 6 chantiers »). */
  compteur?: ReactNode;
  /**
   * Le tableau ; ou, à sa place, l'état de la liste (vide, sans résultat, chargement,
   * erreur) : la recherche et le compteur restent au-dessus.
   */
  contenu: ReactNode;
  /** Texte du pied, à gauche (« Chantiers 1 à 6 sur 6 »). Absent avec un état. */
  piedGauche?: ReactNode;
  /** Pagination, en bas à droite. Absente avec un état. */
  pagination?: ReactNode;
  /** Vrai pendant le chargement : la carte est annoncée occupée. */
  occupee?: boolean;
};

/** Pied de la carte : le texte de pagination à gauche, les pages à droite. */
function PiedDeListe({
  piedGauche,
  pagination,
}: Pick<ProprietesCarteListe, "piedGauche" | "pagination">) {
  if (!piedGauche && !pagination) return null;
  return (
    <div className="flex flex-col items-start gap-3 border-t px-4 py-3.5 text-detail text-texte-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div>{piedGauche}</div>
      {pagination}
    </div>
  );
}

/** Barre d'outils de la carte : la recherche à gauche, le compteur à droite. */
function OutilsDeListe({
  recherche,
  compteur,
}: Pick<ProprietesCarteListe, "recherche" | "compteur">) {
  if (!recherche && !compteur) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-3.5 sm:gap-4">
      {recherche}
      {compteur}
    </div>
  );
}

/** Carte d'une liste : recherche et compteur, le tableau ou son état, puis la pagination. */
export function CarteListe(proprietes: ProprietesCarteListe) {
  return (
    <Card
      className="overflow-hidden"
      aria-busy={proprietes.occupee || undefined}
    >
      <OutilsDeListe
        recherche={proprietes.recherche}
        compteur={proprietes.compteur}
      />
      {proprietes.contenu}
      <PiedDeListe
        piedGauche={proprietes.piedGauche}
        pagination={proprietes.pagination}
      />
    </Card>
  );
}

/** Compteur de la carte, en pastille grise (« 47 clients »). */
export function CompteurListe({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-surface-3 px-2.75 py-1 text-note font-semibold whitespace-nowrap text-texte-2">
      {children}
    </span>
  );
}
