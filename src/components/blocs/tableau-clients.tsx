// Tableau de la liste des clients (s02, docs/design/blocs.html) : avatar d'initiales, nom
// (lien vers la fiche quand il y en a une), e-mail, téléphone, ville et, quand le produit les
// connaît (`avecChiffres`), le nombre de chantiers et de devis en cours. Plus son esquisse de
// chargement, aux mêmes colonnes. Les `data-testid` sont ceux de l'E2E de s02. Sous 768 px,
// chaque client se lit en fiche (variante `enFichesSurTelephone`, s23) : nom, puis le reste.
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

/** Chiffres d'un client, déjà écrits ; absents tant que chantiers et devis n'existent pas. */
export type ChiffresClient = {
  chantiers: string;
  devisEnCours: string;
  /** Vrai quand au moins un devis attend : le compteur passe à l'ambre. */
  devisEnAttente: boolean;
};

/** Un client tel que la liste l'affiche : toutes les valeurs sont prêtes. */
export type LigneClient = {
  id: string;
  nom: string;
  initiales: string;
  couleur: CouleurAvatar;
  email: string;
  telephone: string;
  ville: string;
  chiffres?: ChiffresClient;
  /** Adresse de la fiche du client ; toute la ligne y mène. */
  href?: string;
};

export type ProprietesTableauClients = {
  clients: LigneClient[];
  /** Montre les colonnes « Chantiers » et « Devis en cours ». */
  avecChiffres: boolean;
};

const ENTETES = ["Nom", "E-mail", "Téléphone", "Ville"];
const [TITRE_CHANTIERS, TITRE_DEVIS] = ["Chantiers", "Devis en cours"];

/**
 * En fiche : sous le nom, alignées sur lui (retrait 3,5 + avatar 8,5 + écart 3), sans vide.
 * Une cellule vide (client sans téléphone) est repliée à hauteur nulle, jamais masquée : elle
 * reste dans l'arbre d'accessibilité, sinon la ville serait lue sous l'en-tête « Téléphone ».
 */
const FICHE =
  "max-md:[&>td:first-child]:pb-1 max-md:[&>td+td]:pl-15 max-md:[&>td:empty]:py-0";

/** Intitulés des colonnes, communs au tableau rempli et à son esquisse. */
function EnteteClients({ avecChiffres }: { avecChiffres: boolean }) {
  return (
    <TableHeader>
      <TableRow>
        {ENTETES.map((titre) => (
          <TableHead key={titre} scope="col">
            {titre}
          </TableHead>
        ))}
        {avecChiffres
          ? [TITRE_CHANTIERS, TITRE_DEVIS].map((titre) => (
              <TableHead key={titre} scope="col" className="text-right">
                {titre}
              </TableHead>
            ))
          : null}
      </TableRow>
    </TableHeader>
  );
}

/** Compteurs en pastille (devis en attente : ambre) ; en fiche, derrière leur intitulé. */
function CellulesChiffres({ chiffres }: { chiffres?: ChiffresClient }) {
  const compteurs = [
    { titre: TITRE_CHANTIERS, valeur: chiffres?.chantiers, plein: false },
    {
      titre: TITRE_DEVIS,
      valeur: chiffres?.devisEnCours,
      plein: chiffres?.devisEnAttente,
    },
  ];
  return compteurs.map(({ titre, valeur, plein }) => (
    <TableCell
      key={titre}
      className="text-right max-md:flex max-md:items-center max-md:gap-2"
    >
      <span aria-hidden className="text-texte-2 md:hidden">
        {titre}
      </span>
      <span
        className={cn(
          "inline-grid h-6 min-w-7 place-items-center rounded-full px-2 font-bold",
          plein ? "bg-ambre text-sur-ambre" : "bg-surface-3 text-texte-2",
        )}
      >
        {valeur}
      </span>
    </TableCell>
  ));
}

/**
 * Nom du client, en lien étiré sur toute la ligne (ou la fiche) quand la fiche existe. La fiche
 * est aujourd'hui l'écran de modification (s02) : le lien garde l'identifiant `lien-modifier`.
 * Dans le tableau, un nom très long passe à la ligne au plus à `max-w-xs` et sa colonne garde
 * `min-w-60` (jamais écrasée) ; en fiche, il passe à la ligne où il faut, sans déborder.
 */
function NomClient({ client }: { client: LigneClient }) {
  const nom = (
    <span
      className="block font-bold max-md:wrap-anywhere md:max-w-xs md:min-w-60"
      data-testid="client-nom"
    >
      {client.nom}
    </span>
  );
  if (!client.href) return nom;
  return (
    <Link
      href={client.href}
      className="no-underline after:absolute after:inset-0 group-hover/ligne:underline"
      data-testid="lien-modifier"
    >
      {nom}
    </Link>
  );
}

/** Une ligne de client. */
function LigneDuTableau({
  client,
  avecChiffres,
}: {
  client: LigneClient;
  avecChiffres: boolean;
}) {
  return (
    <TableRow
      data-testid="ligne-client"
      className={cn(
        FICHE,
        client.href && "group/ligne relative cursor-pointer",
      )}
    >
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar couleur={client.couleur} aria-hidden>
            <AvatarFallback>{client.initiales}</AvatarFallback>
          </Avatar>
          <NomClient client={client} />
        </div>
      </TableCell>
      <TableCell
        className="text-texte-2 max-md:wrap-anywhere"
        data-testid="client-email"
      >
        {client.email}
      </TableCell>
      <TableCell
        className="whitespace-nowrap text-texte-2"
        data-testid="client-telephone"
      >
        {client.telephone}
      </TableCell>
      <TableCell className="max-md:text-texte-2" data-testid="client-ville">
        {client.ville}
      </TableCell>
      {avecChiffres ? <CellulesChiffres chiffres={client.chiffres} /> : null}
    </TableRow>
  );
}

/** Tableau des clients d'une page de la liste ; en fiches sur téléphone. */
export function TableauClients({
  clients,
  avecChiffres,
}: ProprietesTableauClients) {
  return (
    <Table enFichesSurTelephone>
      <EnteteClients avecChiffres={avecChiffres} />
      <TableBody>
        {clients.map((client) => (
          <LigneDuTableau
            key={client.id}
            client={client}
            avecChiffres={avecChiffres}
          />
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

/** Esquisse pendant le chargement, aux mêmes colonnes (en fiches sur téléphone). */
export function TableauClientsEsquisse({
  avecChiffres,
}: {
  avecChiffres: boolean;
}) {
  const barresSousLeNom = (ligne: (typeof ESQUISSES)[number]) => [
    ligne.email,
    "w-27.5",
    ligne.ville,
    ...(avecChiffres
      ? ["ml-auto w-7 max-md:ml-0", "ml-auto w-7 max-md:ml-0"]
      : []),
  ];
  return (
    <Table aria-hidden enFichesSurTelephone>
      <EnteteClients avecChiffres={avecChiffres} />
      <TableBody>
        {ESQUISSES.map((ligne) => (
          <TableRow key={ligne.id} className={FICHE}>
            <TableCell>
              <div className="flex items-center gap-3">
                <Skeleton className="size-8.5 shrink-0 rounded-md" />
                <Skeleton className={ligne.nom} />
              </div>
            </TableCell>
            {barresSousLeNom(ligne).map((largeur, rang) => (
              <TableCell key={`${ligne.id}-${rang.toString()}`}>
                <Skeleton className={largeur} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
