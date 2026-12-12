// Tableau des lignes d'un devis (docs/design/blocs.html), vu par l'entreprise : désignation,
// référence, quantité modifiable, prix de vente, montant, prix d'achat et marge de la ligne.
// Jamais montré au client (règle `entrees-et-sorties`). Une ligne sans prix se teinte de
// rouge ; une quantité changée à la main se marque en ambre. Tout arrive calculé et formaté.

import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/classes";
import { BadgeQuantiteModifiee, BadgeSansPrix } from "./badge-etat";

/** Une ligne du devis, prête à afficher (montants déjà formatés en euros). */
export type LigneDevis = {
  id: string;
  designation: string;
  /** Référence catalogue ; « — » pour une ligne libre. */
  reference: string;
  quantite: string;
  prixUnitaireVente: string;
  montant: string;
  prixUnitaireAchat: string;
  marge: string;
  /** Ligne saisie à la main, hors catalogue. */
  libre?: boolean;
  /** Quantité changée à la main par rapport à l'ouvrage type. */
  modifiee?: boolean;
  /** Produit sans prix de vente : la ligne sort à 0,00 €. */
  sansPrix?: boolean;
  /** Marge de la ligne sous zéro : elle s'écrit en rouge. */
  margeNegative?: boolean;
  /** Nom du champ de quantité pour les lecteurs d'écran, s'il diffère de la désignation. */
  libelleQuantite?: string;
};

const COLONNES = [
  { titre: "Désignation", chiffre: false },
  { titre: "Réf.", chiffre: false },
  { titre: "Qté", chiffre: true },
  { titre: "P.U. vente HT", chiffre: true },
  { titre: "Montant HT", chiffre: true },
  { titre: "P.U. achat", chiffre: true },
  { titre: "Marge ligne", chiffre: true },
];

/** Intitulés des colonnes, communs au tableau rempli et à son esquisse. */
function EnteteLignes() {
  return (
    <TableHeader>
      <TableRow>
        {COLONNES.map((colonne) => (
          <TableHead
            key={colonne.titre}
            scope="col"
            className={cn(colonne.chiffre && "text-right")}
          >
            {colonne.titre}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  );
}

/** Champ de quantité, avec la marque « modifiée » devant quand il le faut. */
function Quantite({ ligne }: { ligne: LigneDevis }) {
  const libelle = ligne.libelleQuantite ?? ligne.designation;
  return (
    <span className="inline-flex items-center gap-1.5">
      {ligne.modifiee ? <BadgeQuantiteModifiee sansIcone /> : null}
      <Input
        name={`quantite-${ligne.id}`}
        type="text"
        inputMode="numeric"
        defaultValue={ligne.quantite}
        aria-label={`Quantité, ${libelle}${ligne.modifiee ? ", modifiée à la main" : ""}`}
        className={cn(
          "h-8 w-13 rounded-md bg-card px-2 text-right font-bold",
          ligne.modifiee && "border-alerte-trait bg-alerte-fond",
        )}
      />
    </span>
  );
}

/** Une ligne du devis. */
function LigneDuTableau({ ligne }: { ligne: LigneDevis }) {
  return (
    <TableRow
      className={cn(ligne.sansPrix && "bg-danger-fond hover:bg-danger-fond")}
    >
      <TableCell>
        <span className="font-bold">{ligne.designation}</span>
        {ligne.libre ? (
          <span className="block text-[12.5px] font-semibold text-texte-2">
            (ligne libre)
          </span>
        ) : null}
      </TableCell>
      <TableCell className="text-[13px] whitespace-nowrap text-texte-2">
        {ligne.reference}
      </TableCell>
      <TableCell className="text-right whitespace-nowrap">
        <Quantite ligne={ligne} />
      </TableCell>
      <TableCell className="text-right whitespace-nowrap">
        {ligne.sansPrix ? <BadgeSansPrix /> : ligne.prixUnitaireVente}
      </TableCell>
      <TableCell className="text-right font-bold whitespace-nowrap">
        {ligne.montant}
      </TableCell>
      <TableCell className="text-right whitespace-nowrap text-texte-2">
        {ligne.prixUnitaireAchat}
      </TableCell>
      <TableCell
        className={cn(
          "text-right whitespace-nowrap",
          ligne.margeNegative && "font-extrabold text-danger",
        )}
      >
        {ligne.marge}
      </TableCell>
    </TableRow>
  );
}

/** Tableau des lignes d'un devis, côté entreprise. */
export function TableauLignesDevis({ lignes }: { lignes: LigneDevis[] }) {
  return (
    <Table>
      <EnteteLignes />
      <TableBody>
        {lignes.map((ligne) => (
          <LigneDuTableau key={ligne.id} ligne={ligne} />
        ))}
      </TableBody>
    </Table>
  );
}

const ESQUISSES = [
  { id: "a", designation: "w-55", reference: "w-20" },
  { id: "b", designation: "w-45", reference: "w-22.5" },
  { id: "c", designation: "w-60", reference: "w-17.5" },
];
const MONTANTS_ESQUISSES = ["w-20", "w-20", "w-17.5", "w-17.5"];

/** Esquisse du tableau pendant le chargement, aux mêmes colonnes. */
export function TableauLignesDevisEsquisse() {
  return (
    <Table aria-hidden>
      <EnteteLignes />
      <TableBody>
        {ESQUISSES.map((ligne) => (
          <TableRow key={ligne.id}>
            <TableCell>
              <Skeleton className={ligne.designation} />
            </TableCell>
            <TableCell>
              <Skeleton className={ligne.reference} />
            </TableCell>
            <TableCell>
              <Skeleton className="ml-auto h-8 w-13 rounded-md" />
            </TableCell>
            {MONTANTS_ESQUISSES.map((largeur, rang) => (
              <TableCell key={`${ligne.id}-${rang.toString()}`}>
                <Skeleton className={cn("ml-auto", largeur)} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
