// Carte « Totaux » d'un devis (docs/design/blocs.html) : matériel, main d'œuvre, total HT,
// TVA et total TTC mis en avant. Les montants arrivent calculés et formatés par le module
// devis (règle 14 de la stratégie de tests) : la carte ne fait que les ranger.
import { Card, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/classes";

/** Totaux d'un devis, déjà formatés en euros (« 4 993,20 € »). */
export type TotauxDevis = {
  materielHt: string;
  mainOeuvreHt: string;
  totalHt: string;
  /** Libellé de la ligne de TVA, avec son taux (« TVA 20 % »). */
  libelleTva: string;
  tva: string;
  totalTtc: string;
};

/** Une ligne de la liste des totaux. */
function Ligne({
  libelle,
  montant,
  className,
}: {
  libelle: string;
  montant: string;
  className?: string;
}) {
  return (
    <div className={cn("flex justify-between py-1.75 text-texte-2", className)}>
      <dt>{libelle}</dt>
      <dd className="font-bold text-foreground tabular-nums">{montant}</dd>
    </div>
  );
}

/** Carte des totaux ; sans `totaux`, elle est esquissée (chargement). */
export function CarteTotaux({ totaux }: { totaux?: TotauxDevis }) {
  return (
    <Card className="px-5.5 py-5" aria-hidden={totaux ? undefined : true}>
      <CardTitle className="mb-3.5">Totaux</CardTitle>
      {totaux ? <ListeTotaux totaux={totaux} /> : <EsquisseTotaux />}
    </Card>
  );
}

/** Les cinq lignes des totaux, le total TTC en grand sur fond `surface-2`. */
function ListeTotaux({ totaux }: { totaux: TotauxDevis }) {
  return (
    <dl>
      <Ligne libelle="Matériel HT" montant={totaux.materielHt} />
      <Ligne libelle="Main d'œuvre HT" montant={totaux.mainOeuvreHt} />
      <Ligne
        libelle="Total HT"
        montant={totaux.totalHt}
        className="mt-1 border-t pt-2.75 font-bold text-foreground"
      />
      <Ligne libelle={totaux.libelleTva} montant={totaux.tva} />
      <div className="mt-2 flex items-baseline justify-between rounded-lg bg-surface-2 px-3.5 py-3 font-extrabold">
        <dt>Total TTC</dt>
        <dd className="text-total leading-8 font-extrabold tracking-[-0.02em] tabular-nums">
          {totaux.totalTtc}
        </dd>
      </div>
    </dl>
  );
}

/** Esquisse immobile des totaux. */
function EsquisseTotaux() {
  return (
    <div className="flex flex-col gap-4.5 pt-1">
      <Skeleton />
      <Skeleton className="w-4/5" />
      <Skeleton />
      <Skeleton className="w-7/10" />
      <Skeleton className="h-9 rounded-md" />
    </div>
  );
}
