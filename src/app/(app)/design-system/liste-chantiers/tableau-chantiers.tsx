// Tableau JETABLE des chantiers fictifs (leçon DS-04), contenu de la carte de la page
// `/design-system/liste-chantiers` : nom, client, période et badge de statut, d'après
// l'écran « Chantiers » de docs/design/app.html. À SUPPRIMER avec `/design-system` ; le
// vrai tableau naîtra avec sa story (s03).
import { BadgeStatutChantier } from "@/components/blocs/badge-etat";
import type { ChantierFrise } from "@/components/blocs/frise-ligne";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ENTETES = ["Chantier", "Client", "Période", "Statut"];

/** Les chantiers fictifs, un par ligne. */
export function TableauChantiers({
  chantiers,
}: {
  chantiers: ChantierFrise[];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {ENTETES.map((titre) => (
            <TableHead key={titre} scope="col">
              {titre}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {chantiers.map((chantier) => (
          <TableRow key={chantier.id}>
            <TableCell className="font-bold">{chantier.nom}</TableCell>
            <TableCell>{chantier.client}</TableCell>
            <TableCell className="whitespace-nowrap text-texte-2 tabular-nums">
              {chantier.dates}
            </TableCell>
            <TableCell>
              <BadgeStatutChantier statut={chantier.statut} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
