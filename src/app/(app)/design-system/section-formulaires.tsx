// Sections des formulaires de la page jetable `/design-system` (leçon DS-03) : connexion
// (s01) et fiche client (s02) dans chacun de leurs états. Chaque formulaire reçoit l'action
// factice de `actions.ts`, qui ne fait rien : la page montre les états, pas le traitement.
import { FormulaireClient } from "@/components/blocs/formulaire-client";
import { FormulaireConnexion } from "@/components/blocs/formulaire-connexion";
import { actionFactice } from "./actions";
import { Etat, Grille, Section } from "./cadre";
import {
  EMAIL_FICTIF,
  ENTREPRISE_FICTIVE,
  FICHE_FICTIVE,
} from "./donnees-clients";

/** Le formulaire de connexion : vide, en cours, refusé. */
export function SectionConnexion() {
  const commun = {
    action: actionFactice,
    entreprise: ENTREPRISE_FICTIVE,
    niveauTitre: "h2",
  } as const;
  return (
    <Section
      id="connexion"
      titre="Formulaire de connexion"
      puces={["s01", "FormulaireConnexion"]}
      intro="Un mauvais mot de passe et un e-mail inconnu donnent le même message : il ne désigne aucun champ, il les décrit tous les deux."
    >
      <Grille colonnes={3}>
        <Etat titre="Vide">
          <FormulaireConnexion {...commun} prefixe="cx-vide" />
        </Etat>
        <Etat titre="En cours">
          <FormulaireConnexion
            {...commun}
            prefixe="cx-en-cours"
            email={EMAIL_FICTIF}
            enCours
          />
        </Etat>
        <Etat titre="Erreur">
          <FormulaireConnexion
            {...commun}
            prefixe="cx-erreur"
            email={EMAIL_FICTIF}
            erreur="E-mail ou mot de passe incorrect."
          />
        </Etat>
      </Grille>
    </Section>
  );
}

type EtatClientMontre = {
  id: string;
  titre: string;
  precision?: string;
  valeurs?: Record<string, string>;
  erreurs?: Record<string, string>;
  enCours?: boolean;
};

/** Les états du formulaire client montrés dans la page. */
const ETATS_CLIENT: EtatClientMontre[] = [
  { id: "vide", titre: "Vide" },
  { id: "rempli", titre: "Rempli", valeurs: FICHE_FICTIVE },
  {
    id: "en-cours",
    titre: "Envoi en cours",
    precision: "champs en lecture seule, bouton occupé",
    valeurs: FICHE_FICTIVE,
    enCours: true,
  },
  {
    id: "erreur-vide",
    titre: "Erreur",
    precision: "formulaire envoyé vide",
    erreurs: {
      nom: "Le nom est obligatoire.",
      email: "L'e-mail est obligatoire.",
    },
  },
  {
    id: "erreur-format",
    titre: "Erreur",
    precision: "e-mail mal formé",
    valeurs: { ...FICHE_FICTIVE, email: "contact@morel" },
    erreurs: { email: "L'e-mail n'est pas valide." },
  },
  {
    id: "erreur-doublon",
    titre: "Erreur",
    precision: "e-mail déjà pris, refusé par le serveur",
    valeurs: FICHE_FICTIVE,
    erreurs: { email: "Un client utilise déjà cet e-mail." },
  },
];

/** Le formulaire client : vide, rempli, en cours et trois refus. */
export function SectionFormulaireClient() {
  return (
    <Section
      id="formulaire-client"
      titre="Formulaire client"
      puces={["s02", "FormulaireClient"]}
      intro="Nom et e-mail obligatoires, marqués d'un astérisque. Chaque erreur s'écrit sous son champ, reliée à lui, avec le message exact du serveur."
    >
      <Grille colonnes={2}>
        {ETATS_CLIENT.map((etat) => (
          <Etat key={etat.id} titre={etat.titre} precision={etat.precision}>
            <FormulaireClient
              action={actionFactice}
              titre="Nouveau client"
              hrefAnnuler="#formulaire-client"
              prefixe={`fc-${etat.id}`}
              valeurs={etat.valeurs}
              erreurs={etat.erreurs}
              enCours={etat.enCours}
            />
          </Etat>
        ))}
      </Grille>
    </Section>
  );
}
