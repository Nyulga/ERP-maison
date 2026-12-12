// Données fictives de la page jetable `/design-system` (leçon DS-03) : le devis D-2026-0014
// et le devis à perte D-2026-0017 de docs/design/blocs.html, montants déjà formatés comme le
// module devis les rendra. Aucune donnée d'entreprise réelle.
import type { MargeDevis } from "@/components/blocs/marge-devis";
import type { LigneDevis } from "@/components/blocs/tableau-lignes-devis";
import type { TotauxDevis } from "@/components/blocs/totaux-devis";

export const SOURCE_FICTIVE =
  "Depuis l'ouvrage « Salle de réunion visio 12 places »";

type Ligne = [string, string, string, string, string, string, string];

/** Désignation, référence, quantité, P.U. vente, montant, P.U. achat, marge. */
const LIGNES: Ligne[] = [
  [
    'Écran 75" 4K professionnel',
    "ECR-75-4K",
    "1",
    "1 790,00 €",
    "1 790,00 €",
    "1 290,00 €",
    "500,00 €",
  ],
  [
    "Barre de visioconférence USB",
    "VISIO-BAR-U",
    "1",
    "1 290,00 €",
    "1 290,00 €",
    "940,00 €",
    "350,00 €",
  ],
  [
    "Support mural fixe grand écran",
    "SUP-MUR-XL",
    "1",
    "139,00 €",
    "139,00 €",
    "85,00 €",
    "54,00 €",
  ],
  [
    "Boîtier de présentation sans fil",
    "PRES-SF-2",
    "1",
    "0,00 €",
    "0,00 €",
    "610,00 €",
    "−610,00 €",
  ],
  [
    "Câble HDMI 2.1 — 10 m",
    "HDMI21-10",
    "2",
    "54,00 €",
    "108,00 €",
    "32,00 €",
    "44,00 €",
  ],
  [
    "Prise RJ45 cat. 6 encastrée",
    "RJ45-C6-E",
    "4",
    "18,00 €",
    "72,00 €",
    "9,50 €",
    "34,00 €",
  ],
  [
    "Goulotte PVC 60×40 (m)",
    "GOUL-6040",
    "6",
    "14,50 €",
    "87,00 €",
    "7,20 €",
    "43,80 €",
  ],
  [
    "Déplacement et évacuation des emballages",
    "—",
    "1",
    "90,00 €",
    "90,00 €",
    "0,00 €",
    "90,00 €",
  ],
];

/** Ce qui distingue certaines lignes : sans prix, quantité modifiée, ligne libre. */
const PARTICULARITES: Record<string, Partial<LigneDevis>> = {
  "PRES-SF-2": { sansPrix: true, margeNegative: true },
  "RJ45-C6-E": { modifiee: true },
  "GOUL-6040": { modifiee: true },
  "—": { libre: true },
};

export const LIGNES_FICTIVES: LigneDevis[] = LIGNES.map((ligne) => {
  const [designation, reference, quantite] = ligne;
  return {
    id: reference,
    designation,
    reference,
    quantite,
    prixUnitaireVente: ligne[3],
    montant: ligne[4],
    prixUnitaireAchat: ligne[5],
    marge: ligne[6],
    ...PARTICULARITES[reference],
  };
});

export const TOTAUX_FICTIFS: TotauxDevis = {
  materielHt: "3 576,00 €",
  mainOeuvreHt: "585,00 €",
  totalHt: "4 161,00 €",
  libelleTva: "TVA 20 %",
  tva: "832,20 €",
  totalTtc: "4 993,20 €",
};

export const MARGE_FICTIVE: MargeDevis = {
  montant: "1 090,80 €",
  pourcentage: "26,2 %",
  part: 26.2,
  negative: false,
  coutAchat: "3 070,20 €",
};

export const TOTAUX_A_ZERO: TotauxDevis = {
  materielHt: "0,00 €",
  mainOeuvreHt: "0,00 €",
  totalHt: "0,00 €",
  libelleTva: "TVA 20 %",
  tva: "0,00 €",
  totalTtc: "0,00 €",
};

export const TOTAUX_A_PERTE: TotauxDevis = {
  materielHt: "2 450,00 €",
  mainOeuvreHt: "520,00 €",
  totalHt: "2 970,00 €",
  libelleTva: "TVA 20 %",
  tva: "594,00 €",
  totalTtc: "3 564,00 €",
};

export const MARGE_A_PERTE: MargeDevis = {
  montant: "−210,00 €",
  pourcentage: "−7,1 %",
  part: 0,
  negative: true,
  coutAchat: "3 180,00 €",
};
