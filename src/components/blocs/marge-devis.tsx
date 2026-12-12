// Carte « Marge » d'un devis (docs/design/blocs.html) : surface bleu nuit, marge en euros et
// en pourcentage du total HT, jauge ambre, coût d'achat sur une plaque de verre. Une marge
// négative n'est pas lissée : sa pastille passe au rouge plein. La marge arrive calculée par
// le module devis ; la carte ne compare rien et ne calcule rien. Réservée à l'entreprise.
import { CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/classes";

/** Marge d'un devis, prête à afficher. */
export type MargeDevis = {
  /** Marge en euros (« 1 090,80 € », « −210,00 € »). */
  montant: string;
  /** Part du total HT (« 26,2 % »). */
  pourcentage: string;
  /** Remplissage de la jauge, de 0 à 100 (0 pour une marge négative). */
  part: number;
  /** Marge sous zéro : la pastille passe au rouge. */
  negative: boolean;
  /** Coût d'achat total (« 3 070,20 € »). */
  coutAchat: string;
};

const FOND_NUIT =
  "[background:radial-gradient(color-mix(in_srgb,var(--sur-sombre)_8%,transparent)_1px,transparent_1.4px)_0_0/16px_16px,linear-gradient(140deg,var(--bandeau-1),var(--bandeau-2))]";
const SQUELETTE_NUIT = "bg-sur-sombre/14";
const PLAQUE_VERRE =
  "mt-auto rounded-lg border border-sur-sombre/20 bg-sur-sombre/8 px-3.5 py-2.5 text-tableau leading-5 text-sur-sombre-2 backdrop-blur-md";

/** Graduation sous la jauge. */
function Echelle() {
  return (
    <div
      aria-hidden
      className="mt-1.5 mb-4.5 flex justify-between text-petit leading-4 font-semibold text-sur-sombre-2"
    >
      <span>0 %</span>
      <span>50 %</span>
      <span>100 %</span>
    </div>
  );
}

/** Valeur, jauge et coût d'achat ; sans marge, un tiret et une phrase d'attente. */
function Contenu({ marge }: { marge: MargeDevis | null }) {
  return (
    <>
      <p className="mt-1 flex items-center gap-3 text-marge leading-tight font-extrabold tracking-[-0.03em] tabular-nums">
        {marge ? <span>{marge.montant}</span> : <span aria-hidden>—</span>}
        {marge ? (
          <span
            className={cn(
              "rounded-full px-3 py-1 text-pastille leading-7 tracking-[-0.01em]",
              marge.negative
                ? "bg-danger-plein text-sur-sombre"
                : "bg-ambre text-sur-ambre",
            )}
          >
            {marge.pourcentage}
          </span>
        ) : (
          <span className="sr-only">pas encore de marge</span>
        )}
      </p>
      <Progress
        aria-hidden
        value={marge?.part ?? 0}
        className="mt-4.5 h-3.5 bg-sur-sombre/14 [&>[data-slot=progress-indicator]]:bg-ambre"
      />
      <Echelle />
      <p className={PLAQUE_VERRE}>
        {marge ? (
          <>
            Coût d'achat{" "}
            <strong className="text-sur-sombre tabular-nums">
              {marge.coutAchat}
            </strong>
          </>
        ) : (
          "La marge s'affiche dès la première ligne."
        )}
      </p>
    </>
  );
}

/** Esquisse immobile, en voile blanc sur le bleu nuit. */
function Esquisse() {
  return (
    <div aria-hidden className="flex flex-col gap-4.5 pt-2">
      <Skeleton className={cn("h-9 w-7/10 rounded-md", SQUELETTE_NUIT)} />
      <Skeleton className={cn("h-3.5", SQUELETTE_NUIT)} />
      <Skeleton className={cn("w-3/5", SQUELETTE_NUIT)} />
      <Skeleton className={cn("h-9 rounded-md", SQUELETTE_NUIT)} />
    </div>
  );
}

export type ProprietesCarteMarge = {
  /** `null` : devis sans ligne, pas encore de marge. */
  marge: MargeDevis | null;
  /** Chargement : la carte garde sa forme, le contenu est esquissé. */
  enChargement?: boolean;
};

/** Marge du devis sur le total HT, toujours visible pendant la préparation du devis. */
export function CarteMarge({
  marge,
  enChargement = false,
}: ProprietesCarteMarge) {
  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl px-6 py-5.5 text-sur-sombre shadow-flottant",
        FOND_NUIT,
      )}
    >
      <CardTitle className="text-sur-sombre-2">Marge sur le total HT</CardTitle>
      {enChargement ? <Esquisse /> : <Contenu marge={marge} />}
    </div>
  );
}
