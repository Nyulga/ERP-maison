// Sections « Badges » et « Alertes » de la page jetable `/design-system` (leçon DS-03) :
// les états des devis, des chantiers et des lignes, puis les quatre sens d'alerte, avec les
// textes de docs/design/blocs.html.
import { CircleCheck, Info, Pencil, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import {
  BadgeEtatDevis,
  BadgeQuantiteModifiee,
  BadgeSansPrix,
  BadgeStatutChantier,
} from "@/components/blocs/badge-etat";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { Etat, Grille, Section } from "./cadre";

/** Une rangée de badges, avec son intitulé. */
function Rangee({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[170px_minmax(0,1fr)] items-center gap-4 border-t px-5 py-4 first:border-t-0">
      <p className="font-bold">{titre}</p>
      <div className="flex flex-wrap items-center gap-2.5">{children}</div>
    </div>
  );
}

/** Les badges d'état. */
export function SectionBadges() {
  return (
    <Section
      id="badges"
      titre="Badges d'état"
      puces={["shadcn/ui : Badge"]}
      intro="Un point de la couleur de l'encre, puis le mot. Seuls « payé » et « en cours » sont pleins d'ambre : ce sont les états qu'on veut voir de loin."
    >
      <Card>
        <Rangee titre="États du devis">
          <BadgeEtatDevis etat="brouillon" />
          <BadgeEtatDevis etat="envoye" />
          <BadgeEtatDevis etat="accepte" />
          <BadgeEtatDevis etat="refuse" />
          <BadgeEtatDevis etat="paye" />
        </Rangee>
        <Rangee titre="Statuts de chantier">
          <BadgeStatutChantier statut="avenir" />
          <BadgeStatutChantier statut="encours" />
          <BadgeStatutChantier statut="termine" />
        </Rangee>
        <Rangee titre="Lignes du devis">
          <BadgeQuantiteModifiee />
          <BadgeSansPrix />
        </Rangee>
      </Card>
    </Section>
  );
}

const ALERTES = [
  {
    sens: "destructive",
    nom: "Problème",
    icone: <TriangleAlert aria-hidden />,
    titre: "1 produit sans prix de vente.",
    texte:
      "« Boîtier de présentation sans fil » sort à 0,00 € : sa ligne perd 610,00 €. Fixez son prix dans le catalogue, ou ajustez la ligne.",
  },
  {
    sens: "attention",
    nom: "Attention",
    icone: <Pencil aria-hidden />,
    titre: "2 quantités modifiées à la main.",
    texte:
      "« Prise RJ45 cat. 6 encastrée » et « Goulotte PVC 60×40 » ne suivent plus l'ouvrage type « Salle de réunion visio 12 places ».",
  },
  {
    sens: "info",
    nom: "Information",
    icone: <Info aria-hidden />,
    titre: "D-2026-0013 envoyé il y a 9 jours, sans réponse.",
    texte: "Relancer Hôtel du Rhône : direction@hotel-rhone.example.com.",
  },
  {
    sens: "succes",
    nom: "Succès",
    icone: <CircleCheck aria-hidden />,
    titre: "Client enregistré.",
    texte:
      "Cabinet Morel & Associés figure maintenant dans la liste des clients.",
  },
] as const;

/** Les quatre sens d'alerte. */
export function SectionAlertes() {
  return (
    <Section
      id="alertes"
      titre="Alertes"
      puces={["shadcn/ui : Alert"]}
      intro="Le problème reprend l'alerte du devis. Attention, information et succès en sont des variantes, faites des jetons alerte, info et succès."
    >
      <Grille colonnes={2}>
        {ALERTES.map((alerte) => (
          <Etat key={alerte.sens} titre={alerte.nom}>
            <Alert variant={alerte.sens}>
              {alerte.icone}
              <AlertTitle>{alerte.titre}</AlertTitle>
              <AlertDescription>
                <p>{alerte.texte}</p>
              </AlertDescription>
            </Alert>
          </Etat>
        ))}
      </Grille>
    </Section>
  );
}
