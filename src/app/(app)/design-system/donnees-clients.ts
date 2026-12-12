// Données fictives de la page jetable `/design-system` (leçon DS-03) : les clients de
// docs/design/blocs.html, e-mails en `example.com`. Aucune donnée d'entreprise réelle.
import type { ProprietesPaginationListe } from "@/components/blocs/pagination-liste";
import type { LigneClient } from "@/components/blocs/tableau-clients";

export const ENTREPRISE_FICTIVE = {
  nom: "Delorme Électricité & Audiovisuel",
  initiales: "DE",
};

export const EMAIL_FICTIF = "julien.ferrand@delorme.example.com";

/** Fiche du « Cabinet Morel & Associés », pour les formulaires remplis. */
export const FICHE_FICTIVE: Record<string, string> = {
  nom: "Cabinet Morel & Associés",
  email: "contact@morel.example.com",
  telephone: "04 78 00 00 14",
  rue: "3 place Bellecour",
  codePostal: "69002",
  ville: "Lyon",
};

export const CLIENTS_FICTIFS: LigneClient[] = [
  {
    id: "lumen",
    nom: "Agence Lumen Communication",
    initiales: "AL",
    couleur: "violet",
    email: "bonjour@lumen.example.com",
    telephone: "04 78 00 00 07",
    ville: "Lyon",
    chantiers: "1",
    devisEnCours: "0",
    devisEnAttente: false,
  },
  {
    id: "morel",
    nom: "Cabinet Morel & Associés",
    initiales: "CM",
    couleur: "sarcelle",
    email: "contact@morel.example.com",
    telephone: "04 78 00 00 14",
    ville: "Lyon",
    chantiers: "2",
    devisEnCours: "1",
    devisEnAttente: true,
    href: "#liste-clients",
  },
  {
    id: "brotteaux",
    nom: "Clinique vétérinaire des Brotteaux",
    initiales: "CV",
    couleur: "rose",
    email: "accueil@brotteaux-veto.example.com",
    telephone: "04 72 00 00 31",
    ville: "Lyon",
    chantiers: "1",
    devisEnCours: "0",
    devisEnAttente: false,
  },
  {
    id: "jean-moulin",
    nom: "Collège Jean-Moulin",
    initiales: "CJ",
    couleur: "bleu",
    email: "intendance@college-jmoulin.example.com",
    telephone: "04 78 00 00 23",
    ville: "Bron",
    chantiers: "1",
    devisEnCours: "1",
    devisEnAttente: true,
  },
  {
    id: "rhone",
    nom: "Hôtel du Rhône",
    initiales: "HR",
    couleur: "orange",
    email: "direction@hotel-rhone.example.com",
    telephone: "04 72 00 00 48",
    ville: "Lyon",
    chantiers: "1",
    devisEnCours: "1",
    devisEnAttente: true,
  },
];

export const PAGINATION_FICTIVE: ProprietesPaginationListe = {
  resume: "Clients 1 à 20 sur 47",
  libelle: "Pagination des clients",
  pages: [
    { numero: "1", href: "#liste-clients", courante: true },
    { numero: "2", href: "#liste-clients", courante: false },
    { numero: "3", href: "#liste-clients", courante: false },
  ],
  hrefSuivante: "#liste-clients",
};
