// Badges d'état des devis et des chantiers (docs/design/blocs.html) : un état reçu, son
// libellé français et sa couleur. Aucune règle sur les transitions ici : le bloc affiche
// l'état qu'on lui donne (règle 18 de la stratégie de tests, portée par le module devis).
import { Pencil, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export type EtatDevis = "brouillon" | "envoye" | "accepte" | "refuse" | "paye";
export type StatutChantier = "avenir" | "encours" | "termine";

const LIBELLES_ETAT_DEVIS: Record<EtatDevis, string> = {
  brouillon: "Brouillon",
  envoye: "Envoyé",
  accepte: "Accepté",
  refuse: "Refusé",
  paye: "Payé",
};

const LIBELLES_STATUT_CHANTIER: Record<StatutChantier, string> = {
  avenir: "À venir",
  encours: "En cours",
  termine: "Terminé",
};

/** État d'un devis, de « Brouillon » à « Payé » (seul « Payé » est plein d'ambre). */
export function BadgeEtatDevis({ etat }: { etat: EtatDevis }) {
  return <Badge variant={etat}>{LIBELLES_ETAT_DEVIS[etat]}</Badge>;
}

/** Statut d'un chantier : à venir, en cours (plein d'ambre) ou terminé. */
export function BadgeStatutChantier({ statut }: { statut: StatutChantier }) {
  return <Badge variant={statut}>{LIBELLES_STATUT_CHANTIER[statut]}</Badge>;
}

/**
 * Ligne du devis dont la quantité a été changée à la main. `libelle` la précise au besoin ;
 * `sansIcone` pour la marque compacte posée devant le champ de quantité.
 */
export function BadgeQuantiteModifiee({
  libelle = "modifiée",
  sansIcone = false,
}: {
  libelle?: string;
  sansIcone?: boolean;
}) {
  return (
    <Badge variant="modifiee">
      {sansIcone ? null : <Pencil aria-hidden />}
      {libelle}
    </Badge>
  );
}

/** Ligne du devis dont le produit n'a pas de prix de vente : elle sort à 0,00 €. */
export function BadgeSansPrix() {
  return (
    <Badge variant="sansPrix">
      <TriangleAlert aria-hidden />
      sans prix
    </Badge>
  );
}
