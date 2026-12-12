// Tableau de la liste des clients (s02, docs/design/blocs.html) : avatar d'initiales, nom
// (lien vers la fiche quand il y en a une), e-mail, téléphone, ville, nombre de chantiers
// et de devis en cours. Plus son esquisse de chargement, aux mêmes colonnes.
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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

export type CouleurAvatar =
  | "sarcelle"
  | "violet"
  | "rose"
  | "bleu"
  | "orange"
  | "ardoise";

/** Un client tel que la liste l'affiche : toutes les valeurs sont prêtes. */
export type LigneClient = {
  id: string;
  nom: string;
  initiales: string;
  couleur: CouleurAvatar;
  email: string;
  telephone: string;
  ville: string;
  chantiers: string;
  devisEnCours: string;
  /** Vrai quand au moins un devis attend : le compteur passe à l'ambre. */
  devisEnAttente: boolean;
  /** Adresse de la fiche du client ; toute la ligne y mène. */
  href?: string;
};

const ENTETES = ["Nom", "E-mail", "Téléphone", "Ville"];
const ENTETES_CHIFFRES = ["Chantiers", "Devis en cours"];

/** Intitulés des colonnes, communs au tableau rempli et à son esquisse. */
function EnteteClients() {
  return (
    <TableHeader>
      <TableRow>
        {ENTETES.map((titre) => (
          <TableHead key={titre} scope="col">
            {titre}
          </TableHead>
        ))}
        {ENTETES_CHIFFRES.map((titre) => (
          <TableHead key={titre} scope="col" className="text-right">
            {titre}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  );
}

/** Petit compteur en pastille ; `plein` le met en ambre pour attirer l'œil. */
function Compteur({ valeur, plein }: { valeur: string; plein: boolean }) {
  return (
    <span
      className={cn(
        "inline-grid h-6 min-w-7 place-items-center rounded-full px-2 font-bold",
        plein ? "bg-ambre text-sur-ambre" : "bg-surface-3 text-texte-2",
      )}
    >
      {valeur}
    </span>
  );
}

/** Nom du client, en lien étiré sur toute la ligne quand la fiche existe. */
function NomClient({ client }: { client: LigneClient }) {
  if (!client.href) return <span className="font-bold">{client.nom}</span>;
  return (
    <Link
      href={client.href}
      className="font-bold no-underline after:absolute after:inset-0 group-hover/ligne:underline"
      data-testid="client-nom"
    >
      {client.nom}
    </Link>
  );
}

/** Une ligne de client. */
function LigneDuTableau({ client }: { client: LigneClient }) {
  return (
    <TableRow
      data-testid="ligne-client"
      className={cn(client.href && "group/ligne relative cursor-pointer")}
    >
      <TableCell>
        <div className="flex items-center gap-3 whitespace-nowrap">
          <Avatar couleur={client.couleur} aria-hidden>
            <AvatarFallback>{client.initiales}</AvatarFallback>
          </Avatar>
          <NomClient client={client} />
        </div>
      </TableCell>
      <TableCell className="text-texte-2">{client.email}</TableCell>
      <TableCell className="whitespace-nowrap text-texte-2">
        {client.telephone}
      </TableCell>
      <TableCell>{client.ville}</TableCell>
      <TableCell className="text-right">
        <Compteur valeur={client.chantiers} plein={false} />
      </TableCell>
      <TableCell className="text-right">
        <Compteur valeur={client.devisEnCours} plein={client.devisEnAttente} />
      </TableCell>
    </TableRow>
  );
}

/** Tableau des clients d'une page de la liste. */
export function TableauClients({ clients }: { clients: LigneClient[] }) {
  return (
    <Table>
      <EnteteClients />
      <TableBody>
        {clients.map((client) => (
          <LigneDuTableau key={client.id} client={client} />
        ))}
      </TableBody>
    </Table>
  );
}

/** Largeurs des barres esquissées, ligne par ligne, pour un rendu moins mécanique. */
const ESQUISSES = [
  { id: "a", nom: "w-47.5", email: "w-50", ville: "w-15" },
  { id: "b", nom: "w-37.5", email: "w-42.5", ville: "w-12.5" },
  { id: "c", nom: "w-52.5", email: "w-55", ville: "w-17.5" },
];

/** Esquisse du tableau pendant le chargement : les colonnes restent, les lignes sont grisées. */
export function TableauClientsEsquisse() {
  return (
    <Table aria-hidden>
      <EnteteClients />
      <TableBody>
        {ESQUISSES.map((ligne) => (
          <TableRow key={ligne.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <Skeleton className="size-8.5 shrink-0 rounded-md" />
                <Skeleton className={ligne.nom} />
              </div>
            </TableCell>
            <TableCell>
              <Skeleton className={ligne.email} />
            </TableCell>
            <TableCell>
              <Skeleton className="w-27.5" />
            </TableCell>
            <TableCell>
              <Skeleton className={ligne.ville} />
            </TableCell>
            <TableCell>
              <Skeleton className="ml-auto w-7" />
            </TableCell>
            <TableCell>
              <Skeleton className="ml-auto w-7" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
