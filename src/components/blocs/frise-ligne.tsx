// Une ligne de la frise des chantiers (docs/design/blocs.html) : le nom du chantier et son
// client, la piste avec la période dessinée à sa place, puis les dates. Les positions
// arrivent calculées en pourcentage de la période affichée ; la ligne ne fait que les poser.
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/classes";
import type { StatutChantier } from "./badge-etat";

/** Position d'une barre sur la piste, en pourcentage (« 78.05% »). */
export type PositionFrise = { gauche: string; largeur: string };

/** Un chantier tel que la frise l'affiche. */
export type ChantierFrise = {
  id: string;
  nom: string;
  client: string;
  /** Dates déjà écrites (« 05/01/2027 → 16/01/2027 »). */
  dates: string;
  statut: StatutChantier;
  /** Barre du chantier ; absente quand il sort de la période affichée. */
  position?: PositionFrise;
  /** Chantier hors période : de quel côté (`avant`, `apres`) et ce qu'on en dit. */
  horsPeriode?: { cote: "avant" | "apres"; texte: string };
  /** Phrase complète pour les lecteurs d'écran (« Hall d'accueil : du … au …, à venir. »). */
  description: string;
};

/** Remplissage de chaque statut, repris par la légende. */
export const STYLES_PERIODE: Record<StatutChantier, string> = {
  avenir:
    "border-[1.5px] border-marque-vif bg-[repeating-linear-gradient(-45deg,var(--marque-teinte)_0_6px,color-mix(in_srgb,var(--marque-vif)_22%,var(--marque-teinte))_6px_12px)]",
  encours: "border-[1.5px] border-marque bg-ambre",
  termine: "bg-[color-mix(in_srgb,var(--texte-2)_55%,var(--surface))]",
};

/** Colonnes communes à l'en-tête des mois et aux lignes : nom, piste, dates. */
export const COLONNES_FRISE =
  "grid grid-cols-[250px_minmax(0,1fr)_196px] items-center";

/** Traits verticaux du début de chaque mois. */
export function TraitsDesMois({ positions }: { positions: string[] }) {
  return positions.map((gauche) => (
    <span
      key={gauche}
      aria-hidden
      className="absolute inset-y-0 w-px bg-border"
      style={{ left: gauche }}
    />
  ));
}

/** Pastille d'un chantier hors de la période, au bord de la piste. */
function HorsPeriode({
  cote,
  texte,
}: NonNullable<ChantierFrise["horsPeriode"]>) {
  const Fleche = cote === "avant" ? ChevronLeft : ChevronRight;
  return (
    <span
      className={cn(
        "absolute top-3.75 inline-flex h-6.5 items-center gap-1.5 rounded-sm border border-dashed bg-surface-2 pr-2.5 pl-1.5 text-[12.5px] font-semibold text-texte-2",
        cote === "avant" ? "left-2" : "right-2",
      )}
    >
      <Fleche aria-hidden className="size-3.75" />
      {texte}
    </span>
  );
}

/** Ligne d'un chantier, cachée aux lecteurs d'écran (la liste invisible la double). */
export function FriseLigne({
  chantier,
  traits,
}: {
  chantier: ChantierFrise;
  traits: string[];
}) {
  return (
    <div aria-hidden className={cn(COLONNES_FRISE, "min-h-14")}>
      <p className="pr-4 text-[13.5px] leading-snug">
        <strong className="block">{chantier.nom}</strong>
        <span className="block truncate text-texte-2">{chantier.client}</span>
      </p>
      <div className="relative h-14 border-t">
        <TraitsDesMois positions={traits} />
        {chantier.position ? (
          <span
            className={cn(
              "absolute top-3.75 h-6.5 min-w-3 rounded-sm",
              STYLES_PERIODE[chantier.statut],
            )}
            style={{
              left: chantier.position.gauche,
              width: chantier.position.largeur,
            }}
          />
        ) : null}
        {chantier.horsPeriode ? (
          <HorsPeriode {...chantier.horsPeriode} />
        ) : null}
      </div>
      <p className="pl-4 text-right text-[13px] font-semibold whitespace-nowrap text-texte-2 tabular-nums">
        {chantier.dates}
      </p>
    </div>
  );
}
