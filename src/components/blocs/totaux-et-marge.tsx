// Bloc « totaux et marge » d'un devis (docs/design/blocs.html) : la carte des totaux et la
// carte de marge, côte à côte. Une propriété `etat` choisit l'affichage : `rempli`, `vide`
// (aucune ligne : zéros et tiret) ou `chargement`. Une marge négative (`marge.negative`)
// ajoute au-dessus une alerte qui dit la perte. Réservé aux écrans de l'entreprise.
import { TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AnnonceChargement } from "./etats-de-bloc";
import { CarteMarge, type MargeDevis } from "./marge-devis";
import { CarteTotaux, type TotauxDevis } from "./totaux-devis";

export type ProprietesTotauxEtMarge =
  | { etat: "rempli"; totaux: TotauxDevis; marge: MargeDevis }
  /** Devis sans ligne : les totaux à zéro arrivent formatés, comme les autres. */
  | { etat: "vide"; totaux: TotauxDevis }
  | { etat: "chargement" };

/** Alerte de vente à perte, au-dessus des deux cartes. */
function AlertePerte({ montant }: { montant: string }) {
  return (
    <Alert variant="destructive">
      <TriangleAlert aria-hidden />
      <AlertTitle>Ce devis vend à perte : {montant}.</AlertTitle>
      <AlertDescription>
        <p>
          Le coût d'achat dépasse le total HT. Revoyez les prix de vente ou le
          temps de pose avant d'envoyer.
        </p>
      </AlertDescription>
    </Alert>
  );
}

/** Totaux et marge d'un devis, dans l'état reçu. */
export function TotauxEtMarge(proprietes: ProprietesTotauxEtMarge) {
  const chargement = proprietes.etat === "chargement";
  const totaux = chargement ? undefined : proprietes.totaux;
  const marge = proprietes.etat === "rempli" ? proprietes.marge : null;
  return (
    <div className="flex flex-col gap-2.5" aria-busy={chargement || undefined}>
      {chargement ? <AnnonceChargement texte="Calcul des totaux…" /> : null}
      {marge?.negative ? <AlertePerte montant={marge.montant} /> : null}
      <div className="grid grid-cols-2 items-stretch gap-4">
        <CarteTotaux totaux={totaux} />
        <CarteMarge marge={marge} enChargement={chargement} />
      </div>
    </div>
  );
}
