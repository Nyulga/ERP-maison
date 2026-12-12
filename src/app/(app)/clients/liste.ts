// Mise en forme de la liste des clients pour le bloc `ListeClients` (docs/design-system.md,
// gabarit Liste) : la page de clients lue par le service devient des lignes prêtes à
// afficher, dans l'état du bloc (rempli, vide, sans résultat). Le bloc ne calcule rien
// (règle `implementation-ui`). Le service ne donne ni le total ni les chantiers et devis
// d'un client : ni compteur, ni colonnes chiffrées, jamais un chiffre inventé.
import type { ReactNode } from "react";
import type { ProprietesListeClients } from "@/components/blocs/liste-clients";
import type {
  CouleurAvatar,
  LigneClient,
} from "@/components/blocs/tableau-clients";
import { initialesDe } from "@/components/coque/initiales";
import type { Client, PageDeClients } from "@/modules/clients-chantiers";

/** Adresse de la liste ; la recherche y revient en paramètre `q`. */
const ADRESSE_LISTE = "/clients";

/** Les couleurs d'avatar du design system (`avatar-*`), dans un ordre fixe. */
const COULEURS: CouleurAvatar[] = [
  "sarcelle",
  "violet",
  "rose",
  "bleu",
  "orange",
  "ardoise",
];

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
    recherche: recherche || undefined,
    pagination: {
      resume: `Page ${page}`,
      libelle: "Pages de la liste des clients",
      pages: [
        {
          numero: String(page),
          href: lienDePage(recherche, page),
          courante: true,
        },
      ],
      hrefPrecedente: page > 1 ? lienDePage(recherche, page - 1) : undefined,
      hrefSuivante: suivante ? lienDePage(recherche, page + 1) : undefined,
    },
  };
}
