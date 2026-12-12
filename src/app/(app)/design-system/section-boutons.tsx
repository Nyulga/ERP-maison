// Section « Boutons » de la page jetable `/design-system` (leçon DS-03) : chaque variante du
// bouton habillé, au repos, désactivée et en cours, comme le tableau de docs/design/blocs.html.
import { Eye, HardHat, Plus, Search, Send } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/classes";
import { Section } from "./cadre";

type VarianteMontree = {
  nom: string;
  variant:
    | "default"
    | "outline"
    | "secondary"
    | "verre"
    | "ambre"
    | "ghost"
    | "destructive";
  icone?: ReactNode;
  libelle: string;
  enCours: string;
  survol: string;
};

const VARIANTES: VarianteMontree[] = [
  {
    nom: "Principal",
    variant: "default",
    icone: <Send />,
    libelle: "Envoyer au client",
    enCours: "Envoi en cours…",
    survol: "Le fond fonce : bleu nuit en clair, ambre pâle en sombre.",
  },
  {
    nom: "Secondaire",
    variant: "outline",
    icone: <Eye />,
    libelle: "Aperçu du PDF",
    enCours: "Préparation du PDF…",
    survol: "La bordure passe au bleu vif.",
  },
  {
    nom: "Secondaire teinté",
    variant: "secondary",
    icone: <HardHat />,
    libelle: "Nouveau chantier",
    enCours: "Création…",
    survol: "Une bordure bleu vif apparaît autour de la teinte.",
  },
  {
    nom: "Verre",
    variant: "verre",
    icone: <Search />,
    libelle: "Chercher un client",
    enCours: "Ouverture…",
    survol: "Le voile blanc s'épaissit. Seulement sur un fond nuit.",
  },
  {
    nom: "Ambre",
    variant: "ambre",
    icone: <Plus />,
    libelle: "Nouveau devis",
    enCours: "Création du devis…",
    survol: "L'ambre fonce en clair, s'éclaircit en sombre.",
  },
  {
    nom: "Discret",
    variant: "ghost",
    icone: <Plus />,
    libelle: "Ajouter une ligne libre",
    enCours: "Ajout…",
    survol: "Le pointillé se remplit de la teinte bleue.",
  },
  {
    nom: "Danger",
    variant: "destructive",
    libelle: "Retirer la ligne",
    enCours: "Retrait…",
    survol: "La bordure passe au rouge franc.",
  },
];

const FOND_NUIT = "bg-linear-120 from-bandeau-1 to-bandeau-2";

/** Une rangée du tableau : une variante dans ses trois états. */
function Rangee({ variante }: { variante: VarianteMontree }) {
  const cellule = cn(variante.variant === "verre" && FOND_NUIT);
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell className="w-42.5 font-bold">
        {variante.nom}
        <span className="block text-[13px] font-normal text-texte-2">
          variant=&quot;{variante.variant}&quot;
        </span>
      </TableCell>
      <TableCell className={cellule}>
        <Button variant={variante.variant}>
          {variante.icone}
          {variante.libelle}
        </Button>
      </TableCell>
      <TableCell className={cellule}>
        <Button variant={variante.variant} disabled>
          {variante.icone}
          {variante.libelle}
        </Button>
      </TableCell>
      <TableCell className={cellule}>
        <Button
          variant={variante.variant}
          enCours
          libelleEnCours={variante.enCours}
        >
          {variante.libelle}
        </Button>
      </TableCell>
      <TableCell className="text-[13px] text-texte-2">
        {variante.survol}
      </TableCell>
    </TableRow>
  );
}

/** Les variantes du bouton dans leurs états. */
export function SectionBoutons() {
  return (
    <Section
      id="boutons"
      titre="Boutons"
      puces={["shadcn/ui : Button"]}
      intro="Tous en pastille, gras 700, 40 px de haut. À l'appui, le bouton rétrécit à 96 % avec la courbe --ressort. « En cours » ne fait rien tourner : le libellé dit ce qui se passe et le bouton ne répond plus (propriétés enCours et libelleEnCours)."
    >
      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {["Variante", "Repos", "Désactivé", "En cours", "Survol"].map(
                (titre) => (
                  <TableHead key={titre} scope="col">
                    {titre}
                  </TableHead>
                ),
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {VARIANTES.map((variante) => (
              <Rangee key={variante.variant} variante={variante} />
            ))}
          </TableBody>
        </Table>
      </Card>
    </Section>
  );
}
