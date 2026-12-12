// Bloc « carte d'indicateur » du tableau de bord (docs/design/blocs.html) : un libellé avec
// sa tuile, un grand chiffre, une ligne de contexte. Une propriété `etat` choisit
// l'affichage : `rempli`, `chargement` (chiffre esquissé) ou `sansDonnee` (un tiret et la
// raison, jamais un zéro trompeur). La variante `vedette` cercle la carte d'un liseré bleu
// et ambre, fixe. Le chiffre et la tendance arrivent calculés.
import { TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/classes";
import { AnnonceChargement, Tuile } from "./etats-de-bloc";

type Commun = {
  libelle: string;
  /** Icône Lucide de la tuile. */
  icone: ReactNode;
  /** Carte mise en avant : liseré dégradé bleu vers ambre. */
  vedette?: boolean;
};

export type ProprietesCarteIndicateur = Commun &
  (
    | {
        etat: "rempli";
        /** Chiffre déjà formaté (« 11 », « 68 % »). */
        valeur: string;
        /** Écart à la période précédente, déjà écrit (« +3 ») ; affiché en pastille ambre. */
        tendance?: string;
        /** Ligne de contexte (« contre 8 en novembre »). */
        pied: string;
      }
    | { etat: "chargement" }
    | {
        etat: "sansDonnee";
        /** Pourquoi il n'y a rien. */
        pied: string;
      }
  );

/** Liseré dégradé, peint sous une surface de carte (aucune couleur en dur, aucune animation). */
const LISERE_VEDETTE =
  "border-2 border-transparent hover:border-transparent [background:linear-gradient(var(--card),var(--card))_padding-box,conic-gradient(from_40deg,var(--trait)_0deg,var(--trait)_190deg,var(--marque-vif)_260deg,var(--ambre)_320deg,var(--trait)_360deg)_border-box]";

/** Grand chiffre, et sa pastille de tendance. */
function Valeur({ valeur, tendance }: { valeur: string; tendance?: string }) {
  return (
    <p className="mt-3.5 flex items-baseline gap-3 text-indicateur leading-none font-extrabold tracking-[-0.03em]">
      <span className="tabular-nums">{valeur}</span>
      {tendance ? (
        <span className="inline-flex items-center gap-1.5 self-center rounded-full bg-ambre px-2.75 py-1 text-note font-extrabold tracking-normal text-sur-ambre">
          <TrendingUp aria-hidden className="size-4.5" />
          {tendance}
        </span>
      ) : null}
    </p>
  );
}

/** Chiffre et contexte selon l'état reçu. */
function Corps(proprietes: ProprietesCarteIndicateur) {
  if (proprietes.etat === "chargement") {
    return (
      <>
        <AnnonceChargement texte="Chargement de l'indicateur…" />
        <div aria-hidden className="mt-3.5 flex flex-col gap-2.5">
          <Skeleton className="h-10 w-2/5 rounded-md" />
          <Skeleton className="h-2.5" />
        </div>
      </>
    );
  }
  const rempli = proprietes.etat === "rempli";
  return (
    <>
      {rempli ? (
        <Valeur valeur={proprietes.valeur} tendance={proprietes.tendance} />
      ) : (
        <p className="mt-3.5 text-indicateur leading-none font-extrabold">
          <span aria-hidden>—</span>
          <span className="sr-only">aucune donnée</span>
        </p>
      )}
      <p className="mt-2.5 text-detail text-texte-2">{proprietes.pied}</p>
    </>
  );
}

/** Un indicateur du tableau de bord, dans l'état reçu. */
export function CarteIndicateur(proprietes: ProprietesCarteIndicateur) {
  return (
    <Card
      survol={proprietes.etat === "rempli"}
      aria-busy={proprietes.etat === "chargement" || undefined}
      className={cn("px-5.5 py-5", proprietes.vedette && LISERE_VEDETTE)}
    >
      <p className="flex items-center gap-2.5 text-detail font-semibold text-texte-2">
        <Tuile>{proprietes.icone}</Tuile>
        {proprietes.libelle}
      </p>
      <Corps {...proprietes} />
    </Card>
  );
}
