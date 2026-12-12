// Bloc « frise des chantiers » (docs/design/blocs.html) : une ligne par chantier sur la
// période affichée, la ligne « aujourd'hui » en couleur de focus (bleu en clair, ambre en
// sombre). Un chantier hors de la période le dit au lieu de disparaître ; une liste
// invisible double la frise pour les lecteurs d'écran. Une propriété `etat` choisit
// l'affichage : `rempli` ou `vide`. Toutes les positions arrivent calculées.
import { HardHat } from "lucide-react";
import type { ReactNode } from "react";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/classes";
import type { StatutChantier } from "./badge-etat";
import { EtatVide } from "./etats-de-bloc";
import {
  type ChantierFrise,
  COLONNES_FRISE,
  FriseLigne,
  STYLES_PERIODE,
} from "./frise-ligne";

/** Début d'un mois sur la piste : son libellé et sa position (« 25.2% »). */
export type MoisFrise = { libelle: string; position: string };

type Commun = {
  titre: string;
  /** Période affichée, en toutes lettres (« D'octobre 2026 à janvier 2027 »). */
  periode: string;
};

export type ProprietesFriseChantiers = Commun &
  (
    | {
        etat: "rempli";
        mois: MoisFrise[];
        chantiers: ChantierFrise[];
        /** Repère du jour, s'il tombe dans la période. */
        aujourdhui?: { position: string; libelle: string };
      }
    | {
        etat: "vide";
        texteVide: string;
        /** Bouton « Nouveau chantier ». */
        actions?: ReactNode;
      }
  );

const LEGENDE: { statut: StatutChantier; libelle: string }[] = [
  { statut: "avenir", libelle: "À venir" },
  { statut: "encours", libelle: "En cours" },
  { statut: "termine", libelle: "Terminé" },
];

/** Légende des trois remplissages. */
function Legende() {
  return (
    <div
      aria-hidden
      className="flex gap-4 text-note font-semibold text-texte-2"
    >
      {LEGENDE.map(({ statut, libelle }) => (
        <span key={statut} className="inline-flex items-center gap-1.75">
          <i
            className={cn("h-2.5 w-5.5 rounded-full", STYLES_PERIODE[statut])}
          />
          {libelle}
        </span>
      ))}
    </div>
  );
}

/** En-tête des mois, au-dessus des pistes. */
function EnteteDesMois({ mois }: { mois: MoisFrise[] }) {
  return (
    <div aria-hidden className={cn(COLONNES_FRISE, "min-h-8.5")}>
      <span />
      <div className="relative h-8.5">
        {mois.map((m) => (
          <span
            key={m.libelle}
            className="absolute bottom-1.5 z-3 rounded-full bg-card px-2 py-px text-mini font-bold text-texte-2"
            style={{ left: m.position }}
          >
            {m.libelle}
          </span>
        ))}
      </div>
      <span />
    </div>
  );
}

/** Ligne verticale du jour et son étiquette, posées au-dessus des pistes. */
function RepereDuJour({
  position,
  libelle,
}: {
  position: string;
  libelle: string;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 right-49 left-62.5"
    >
      <span
        className="absolute top-7.5 bottom-0 z-2 -ml-px w-0.5 bg-(--ligne-jour)"
        style={{ left: position }}
      />
      <span
        className="absolute top-0 z-3 -translate-x-1/2 rounded-full bg-ambre px-2.25 py-0.5 text-petit leading-4 font-extrabold whitespace-nowrap text-sur-ambre"
        style={{ left: position }}
      >
        {libelle}
      </span>
    </div>
  );
}

/** Corps de la frise remplie : mois, liste pour lecteurs d'écran, lignes et jour. */
function Frise(
  proprietes: Extract<ProprietesFriseChantiers, { etat: "rempli" }>,
) {
  const traits = proprietes.mois.map((m) => m.position);
  return (
    <div className="px-5 pb-5">
      <div className="relative pt-7.5">
        <EnteteDesMois mois={proprietes.mois} />
        <ul className="sr-only">
          {proprietes.chantiers.map((chantier) => (
            <li key={chantier.id}>{chantier.description}</li>
          ))}
        </ul>
        {proprietes.chantiers.map((chantier) => (
          <FriseLigne key={chantier.id} chantier={chantier} traits={traits} />
        ))}
        {proprietes.aujourdhui ? (
          <RepereDuJour {...proprietes.aujourdhui} />
        ) : null}
      </div>
    </div>
  );
}

/** Frise des périodes des chantiers, dans l'état reçu. */
export function FriseChantiers(proprietes: ProprietesFriseChantiers) {
  const rempli = proprietes.etat === "rempli";
  return (
    <Card className="overflow-x-auto">
      <CardHeader>
        <CardTitle>{proprietes.titre}</CardTitle>
        <CardDescription>{proprietes.periode}</CardDescription>
        {rempli ? (
          <CardAction>
            <Legende />
          </CardAction>
        ) : null}
      </CardHeader>
      {proprietes.etat === "rempli" ? (
        <Frise {...proprietes} />
      ) : (
        <EtatVide
          icone={<HardHat />}
          titre={proprietes.texteVide}
          texte="Un chantier se crée depuis la fiche de son client, avec son adresse d'intervention et ses dates."
          actions={proprietes.actions}
        />
      )}
    </Card>
  );
}
