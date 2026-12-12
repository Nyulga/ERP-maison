// Données fictives de la page jetable `/design-system` (leçon DS-03) : les chantiers de la
// frise de docs/design/blocs.html, d'octobre 2026 à janvier 2027, positions déjà calculées.
// Aucune donnée d'entreprise réelle.
import type { MoisFrise } from "@/components/blocs/frise-chantiers";
import type { ChantierFrise } from "@/components/blocs/frise-ligne";

export const MOIS_FICTIFS: MoisFrise[] = [
  { libelle: "oct. 2026", position: "0%" },
  { libelle: "nov. 2026", position: "25.2%" },
  { libelle: "déc. 2026", position: "49.59%" },
  { libelle: "janv. 2027", position: "74.8%" },
];

export const AUJOURDHUI_FICTIF = {
  position: "58.94%",
  libelle: "Aujourd'hui · 12/12",
};

export const CHANTIERS_FICTIFS: ChantierFrise[] = [
  {
    id: "reunion",
    nom: "Salle de réunion, 2ᵉ étage",
    client: "Cabinet Morel & Associés",
    dates: "05/01/2027 → 16/01/2027",
    statut: "avenir",
    position: { gauche: "78.05%", largeur: "9.76%" },
    description:
      "Salle de réunion, 2ᵉ étage : du 05/01/2027 au 16/01/2027, à venir.",
  },
  {
    id: "hall",
    nom: "Hall d'accueil",
    client: "Hôtel du Rhône",
    dates: "11/01/2027 → 22/01/2027",
    statut: "avenir",
    position: { gauche: "82.93%", largeur: "9.76%" },
    description: "Hall d'accueil : du 11/01/2027 au 22/01/2027, à venir.",
  },
  {
    id: "salles",
    nom: "Salles 101 à 104",
    client: "Collège Jean-Moulin",
    dates: "08/12/2026 → 19/12/2026",
    statut: "encours",
    position: { gauche: "55.28%", largeur: "9.76%" },
    description: "Salles 101 à 104 : du 08/12/2026 au 19/12/2026, en cours.",
  },
  {
    id: "attente",
    nom: "Salle d'attente",
    client: "Clinique vétérinaire des Brotteaux",
    dates: "17/11/2026 → 18/11/2026",
    statut: "termine",
    position: { gauche: "38.21%", largeur: "1.63%" },
    description: "Salle d'attente : du 17/11/2026 au 18/11/2026, terminé.",
  },
  {
    id: "conseil",
    nom: "Salle du conseil",
    client: "Mairie de Villeurbanne",
    dates: "06/10/2026 → 10/10/2026",
    statut: "termine",
    position: { gauche: "4.07%", largeur: "4.07%" },
    description: "Salle du conseil : du 06/10/2026 au 10/10/2026, terminé.",
  },
  {
    id: "open-space",
    nom: "Open space, 3ᵉ étage",
    client: "Cabinet Morel & Associés",
    dates: "02/06/2025 → 06/06/2025",
    statut: "termine",
    horsPeriode: { cote: "avant", texte: "avant la période affichée" },
    description:
      "Open space, 3ᵉ étage : du 02/06/2025 au 06/06/2025, terminé, avant la période affichée.",
  },
];
