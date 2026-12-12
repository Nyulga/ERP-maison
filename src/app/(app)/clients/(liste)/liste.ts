// Mise en forme de la liste des clients pour le bloc `ListeClients` (docs/design-system.md,
// gabarit Liste) : la page de clients lue par le service devient des lignes prêtes à
// afficher, dans l'état du bloc (rempli, vide, sans résultat), avec le compteur, le résumé
// du pied et les numéros de page. Le bloc ne calcule rien (règle `implementation-ui`). Le
// service ne donne ni les chantiers ni les devis d'un client : pas de colonnes chiffrées,
// jamais un chiffre inventé.
import type { ReactNode } from "react";
import type { ProprietesListeClients } from "@/components/blocs/liste-clients";
import type { PageDeListe } from "@/components/blocs/pagination-liste";
import type {
  CouleurAvatar,
  LigneClient,
} from "@/components/blocs/tableau-clients";
import { initialesDe } from "@/lib/initiales";
import type { Client, PageDeClients } from "@/modules/clients-chantiers";

/** Adresse de la liste ; la recherche y revient en paramètre `q`. */
export const ADRESSE_LISTE = "/clients";

/** Les couleurs d'avatar du design system (`avatar-*`), dans un ordre fixe. */
const COULEURS: CouleurAvatar[] = [
  "sarcelle",
  "violet",
  "rose",
  "bleu",
  "orange",
  "ardoise",
];

/** Jusqu'à ce nombre de pages, toutes sont numérotées ; au-delà, une fenêtre avec ellipses. */
const PAGES_SANS_ELLIPSE = 7;

/** Lien vers une autre page de la même recherche. */
function lienDePage(q: string, page: number) {
  const parametres = new URLSearchParams({ page: String(page) });
  if (q) parametres.set("q", q);
  return `${ADRESSE_LISTE}?${parametres}`;
}

/** Couleur stable d'un client : la même à chaque affichage, tirée de son identifiant. */
function couleurDe(id: string): CouleurAvatar {
  let somme = 0;
  for (const caractere of id) somme += caractere.charCodeAt(0);
  return COULEURS[somme % COULEURS.length];
}

/** Un client, tel que le tableau l'affiche ; toute la ligne mène à sa fiche. */
function ligneDe(client: Client): LigneClient {
  return {
    id: client.id,
    nom: client.nom,
    initiales: initialesDe(client.nom),
    couleur: couleurDe(client.id),
    email: client.email,
    telephone: client.telephone ?? "",
    ville: client.ville ?? "",
    href: `${ADRESSE_LISTE}/${client.id}`,
  };
}

/** « 1 client », « 125 clients ». */
const compteDe = (total: number) =>
  total === 1 ? "1 client" : `${total} clients`;

/** « Clients 51 à 100 sur 125 » : la fin de la plage suit les lignes réellement lues. */
function resumeDe({ clients, page, taillePage, total }: PageDeClients) {
  const premier = (page - 1) * taillePage + 1;
  const dernier = premier + clients.length - 1;
  return `Clients ${premier} à ${dernier} sur ${total}`;
}

/**
 * Numéros montrés sur `nombre` pages : tous jusqu'à `PAGES_SANS_ELLIPSE`, sinon la première,
 * la dernière, la courante et ses voisines. Un écart d'une seule page montre son numéro
 * (une ellipse ne cacherait qu'elle) ; un écart plus grand devient une ellipse (`null`).
 */
function numerosMontres(nombre: number, courante: number): (number | null)[] {
  const tous = Array.from({ length: nombre }, (_, i) => i + 1);
  if (nombre <= PAGES_SANS_ELLIPSE) return tous;
  const gardes = tous.filter(
    (n) => n === 1 || n === nombre || Math.abs(n - courante) <= 1,
  );
  const montres: (number | null)[] = [];
  for (const n of gardes) {
    const precedent = montres.at(-1) ?? n - 1;
    if (n - precedent === 2) montres.push(n - 1);
    if (n - precedent > 2) montres.push(null);
    montres.push(n);
  }
  return montres;
}

/** Les pages de la pagination, numéros et ellipses, pour la page courante de la recherche. */
function pagesDe(liste: PageDeClients, recherche: string): PageDeListe[] {
  const nombre = Math.max(1, Math.ceil(liste.total / liste.taillePage));
  return numerosMontres(nombre, liste.page).map((n) =>
    n === null
      ? { ellipse: true }
      : {
          numero: String(n),
          href: lienDePage(recherche, n),
          courante: n === liste.page,
        },
  );
}

/**
 * Propriétés du bloc pour une page de la liste : le tableau et sa pagination, ou l'état vide
 * (avec `actionsSiVide`, le bouton « Nouveau client »), ou la recherche sans résultat.
 */
export function proprietesDeLaListe(
  liste: PageDeClients,
  recherche: string,
  actionsSiVide: ReactNode,
): ProprietesListeClients {
  const commun = { actionRecherche: ADRESSE_LISTE, avecChiffres: false };
  if (liste.clients.length === 0) {
    return recherche
      ? {
          ...commun,
          etat: "sansResultat",
          recherche,
          hrefEffacer: ADRESSE_LISTE,
        }
      : { ...commun, etat: "vide", actions: actionsSiVide };
  }
  const { page, suivante } = liste;
  return {
    ...commun,
    etat: "rempli",
    clients: liste.clients.map(ligneDe),
    compte: compteDe(liste.total),
    recherche: recherche || undefined,
    pagination: {
      resume: resumeDe(liste),
      libelle: "Pages de la liste des clients",
      pages: pagesDe(liste, recherche),
      hrefPrecedente: page > 1 ? lienDePage(recherche, page - 1) : undefined,
      hrefSuivante: suivante ? lienDePage(recherche, page + 1) : undefined,
    },
  };
}
