// Clients de la base de démonstration `erp_demo`, écrits par `scripts/seed/seed-demo.ts`.
// Fixes et fictifs (domaine `example.com`, numéros en 01 99 00, plage réservée à la
// fiction), sans aléatoire : deux remplissages donnent les mêmes fiches. Assez nombreux
// pour remplir trois pages de la liste (50 par page), et assez variés pour regarder un écran
// dans ses cas difficiles : noms très longs, accents et ligatures, fiches incomplètes, noms
// proches pour la recherche, saisie piégée.

/** Une fiche telle que le repository des clients l'écrit. */
export type ClientDeDemo = {
  nom: string;
  email: string;
  telephone: string | null;
  rue: string | null;
  codePostal: string | null;
  ville: string | null;
};

const VILLES = [
  { ville: "Lyon", codePostal: "69002" },
  { ville: "Villeurbanne", codePostal: "69100" },
  { ville: "Vénissieux", codePostal: "69200" },
  { ville: "Bron", codePostal: "69500" },
  { ville: "Caluire-et-Cuire", codePostal: "69300" },
  { ville: "Saint-Étienne", codePostal: "42000" },
  { ville: "Grenoble", codePostal: "38000" },
  { ville: "Échirolles", codePostal: "38130" },
  { ville: "Vienne", codePostal: "38200" },
  { ville: "Bourg-en-Bresse", codePostal: "01000" },
  { ville: "Mâcon", codePostal: "71000" },
  { ville: "Annecy", codePostal: "74000" },
  { ville: "Chambéry", codePostal: "73000" },
  { ville: "Valence", codePostal: "26000" },
  { ville: "L'Isle-d'Abeau", codePostal: "38080" },
];

const RUES = [
  "rue de la République",
  "avenue Jean Jaurès",
  "place Bellecour",
  "quai Saint-Antoine",
  "boulevard des Belges",
  "chemin des Écoliers",
  "impasse du Moulin",
  "cours Lafayette",
];

const PRENOMS = [
  "Camille",
  "Léa",
  "Hugo",
  "Inès",
  "Noé",
  "Zoé",
  "Jules",
  "Maëlle",
  "Théo",
  "Chloé",
  "Raphaël",
  "Anaïs",
];

const NOMS_DE_FAMILLE = [
  "Martin",
  "Bernard",
  "Lefèvre",
  "Moreau",
  "Girard",
  "Rousseau",
  "Faure",
  "Mercier",
  "Blanc",
  "Guérin",
];

/** 12 prénoms × 10 noms, pris en diagonale : 60 couples tous différents. */
const PARTICULIERS = Array.from(
  { length: 60 },
  (_, rang) =>
    `${PRENOMS[rang % PRENOMS.length]} ${NOMS_DE_FAMILLE[rang % NOMS_DE_FAMILLE.length]}`,
);

const ENTREPRISES = [
  "Agence Lumen",
  "Studio Kinoscope",
  "Scènes et Sons",
  "Atelier Pixel Nord",
  "Boréal Événements",
  "Capsule Production",
  "Cinéma Le Phare",
  "Dôme Expositions",
  "Écho Sonorisation",
  "Festival des Pentes",
  "Galerie Halogène",
  "Hangar 21",
  "Ivoire Communication",
  "Jardin des Arts",
  "Kiosque Média",
  "Lanterne Magique",
  "Maison des Ondes",
  "Nuits Claires",
  "Opéra des Collines",
  "Parc des Rencontres",
  "Quartz Vidéo",
  "Radio Traboule",
  "Salle des Tilleuls",
  "Le Transfo",
  "Usine à Rêves",
];

const MAIRIES = VILLES.map(({ ville }) => `Mairie de ${ville}`);

const COLLEGES = [
  "Collège Jean Moulin",
  "Collège Marie Curie",
  "Collège Victor Hugo",
  "Collège Simone Veil",
  "Collège Jules Ferry",
  "Collège Louise Michel",
  "Collège Pierre Brossolette",
  "Collège Olympe de Gouges",
  "Collège Paul Éluard",
  "Collège Saint-Exupéry",
];

/** Les cas qui cassent un écran : longueur, accents et ligatures, noms proches, piège. */
const CAS_DIFFICILES = [
  "Association culturelle et sportive des amis du patrimoine audiovisuel de la vallée du Rhône",
  "Communauté de communes des Monts du Lyonnais et des coteaux du Beaujolais — service culture",
  "Établissement public de coopération culturelle pour la diffusion des arts de la scène",
  "L'Œuvre Lumière",
  "Hôtel-Dieu Événements",
  "Cœur de Scène",
  "Théâtre de l'Écluse",
  "Ægis Productions",
  "Brasserie du Château d'Eau",
  "Dupont Électricité",
  "Dupond Frères",
  "Dupont-Martin Sonorisation",
  "Duponteil Événements",
  "Du Pont Audio",
  "Remise 100 % _lot_A d'O'Hara",
];

/** Un téléphone sur quatre et une adresse sur cinq manquent : des fiches incomplètes. */
const SANS_TELEPHONE_TOUS_LES = 4;
const SANS_ADRESSE_TOUS_LES = 5;

const numero = (rang: number) => String(rang).padStart(3, "0");

/** Le numéro fictif `01 99 00 0x xx` du rang. */
const telephoneDe = (rang: number) =>
  `01 99 00 ${String(rang)
    .padStart(4, "0")
    .replace(/^(\d\d)(\d\d)$/, "$1 $2")}`;

/** La fiche du rang (à partir de 1) : tout ce qui varie en dépend, rien du hasard. */
function ficheDe(nom: string, rang: number): ClientDeDemo {
  const { ville, codePostal } = VILLES[rang % VILLES.length];
  const sansTelephone = rang % SANS_TELEPHONE_TOUS_LES === 0;
  const sansAdresse = rang % SANS_ADRESSE_TOUS_LES === 0;
  return {
    nom,
    email: `client-demo-${numero(rang)}@example.com`,
    telephone: sansTelephone ? null : telephoneDe(rang),
    rue: sansAdresse ? null : `${rang} ${RUES[rang % RUES.length]}`,
    codePostal: sansAdresse ? null : codePostal,
    ville: sansAdresse ? null : ville,
  };
}

/** Les 125 clients de la démo : particuliers, entreprises, mairies, collèges, cas difficiles. */
export const CLIENTS_DEMO: ClientDeDemo[] = [
  ...PARTICULIERS,
  ...ENTREPRISES,
  ...MAIRIES,
  ...COLLEGES,
  ...CAS_DIFFICILES,
].map((nom, index) => ficheDe(nom, index + 1));
