// Page JETABLE de vérification du design system (leçon DS-03) : elle montre les composants
// de base habillés et chaque bloc dans chacun de ses états, avec les données fictives de
// docs/design/blocs.html, pour comparer le rendu à la vitrine en clair et en sombre. Depuis
// DS-04, elle vit dans la coque des écrans connectés (groupe `(app)`, dont le layout exige
// la session) et mène aux deux listes de vérification du gabarit Liste.
// À SUPPRIMER après validation par le PO. Elle-même ne lit aucune donnée d'entreprise.
import type { Metadata } from "next";
import Link from "next/link";
import { Puce } from "./cadre";
import { SectionAlertes, SectionBadges } from "./section-badges-alertes";
import { SectionBase } from "./section-base";
import { SectionBoutons } from "./section-boutons";
import { SectionLignesDevis, SectionTotaux } from "./section-devis";
import {
  SectionConnexion,
  SectionFormulaireClient,
} from "./section-formulaires";
import { SectionListes } from "./section-listes";
import { SectionFrise, SectionIndicateurs } from "./section-pilotage";

export const metadata: Metadata = {
  title: "Design system — vérification (page jetable)",
  robots: { index: false },
};

const SOMMAIRE = [
  { ancre: "boutons", libelle: "Boutons" },
  { ancre: "badges", libelle: "Badges" },
  { ancre: "alertes", libelle: "Alertes" },
  { ancre: "base", libelle: "Autres composants" },
  { ancre: "connexion", libelle: "Connexion" },
  { ancre: "formulaire-client", libelle: "Formulaire client" },
  { ancre: "liste-clients", libelle: "Liste des clients" },
  { ancre: "lignes-devis", libelle: "Lignes du devis" },
  { ancre: "totaux", libelle: "Totaux et marge" },
  { ancre: "indicateurs", libelle: "Indicateurs" },
  { ancre: "frise", libelle: "Frise des chantiers" },
];

/** Les deux écrans de vérification du gabarit Liste (leçon DS-04), jetables eux aussi. */
const LISTES_DE_VERIFICATION = [
  { href: "/design-system/liste-clients", libelle: "Gabarit Liste : clients" },
  {
    href: "/design-system/liste-chantiers",
    libelle: "Gabarit Liste : chantiers",
  },
];

/** Liens vers les listes de vérification du gabarit Liste. */
function GabaritsDeListe() {
  return (
    <nav aria-label="Gabarits de page" className="flex flex-wrap gap-2">
      {LISTES_DE_VERIFICATION.map((liste) => (
        <Link
          key={liste.href}
          href={liste.href}
          className="font-bold text-marque-texte"
        >
          {liste.libelle}
        </Link>
      ))}
    </nav>
  );
}

/** La vitrine des composants et des blocs, dans l'application réelle. */
export default function PageDesignSystem() {
  return (
    <div className="flex flex-col gap-13 pt-2 pb-4">
      <div className="flex max-w-[80ch] flex-col gap-2.5">
        <h1 className="text-[30px] leading-tight font-extrabold tracking-[-0.025em] text-balance">
          Les blocs dans leurs états
        </h1>
        <p className="text-texte-2">
          Page jetable de vérification : les composants de src/components/ui et
          les blocs de src/components/blocs, montrés remplis, vides, en
          chargement et en erreur, avec des données fictives. Le chargement
          garde la forme du bloc et ne tourne jamais en boucle.
        </p>
        <ul className="mt-3.5 flex flex-wrap gap-2">
          {SOMMAIRE.map((entree) => (
            <li key={entree.ancre}>
              <a href={`#${entree.ancre}`} className="no-underline">
                <Puce>{entree.libelle}</Puce>
              </a>
            </li>
          ))}
        </ul>
        <GabaritsDeListe />
      </div>
      <SectionBoutons />
      <SectionBadges />
      <SectionAlertes />
      <SectionBase />
      <SectionConnexion />
      <SectionFormulaireClient />
      <SectionListes />
      <SectionLignesDevis />
      <SectionTotaux />
      <SectionIndicateurs />
      <SectionFrise />
    </div>
  );
}
