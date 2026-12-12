// Bloc « formulaire client » (s02, docs/design/blocs.html) : les champs de la fiche — nom et
// e-mail obligatoires, téléphone et adresse facultatifs —, posés dans les deux colonnes du
// gabarit Formulaire (`GabaritFormulaire`), qui porte la carte, le titre, l'erreur générale
// et les actions. Chaque erreur s'écrit sous son champ, avec le message exact du serveur. Le
// bloc n'appelle rien : il reçoit les valeurs à afficher, les erreurs par champ et l'état
// d'envoi.
import {
  ChampFormulaire,
  type ProprietesChampFormulaire,
} from "./champ-formulaire";

/** Les six champs de la fiche, dans l'ordre de lecture (mêmes noms que l'action s02). */
const CHAMPS_CLIENT: Omit<ProprietesChampFormulaire, "id">[] = [
  {
    nom: "nom",
    libelle: "Nom",
    requis: true,
    large: true,
    autoComplete: "organization",
    testId: "champ-nom",
  },
  {
    nom: "email",
    libelle: "E-mail",
    type: "email",
    requis: true,
    autoComplete: "email",
    testId: "champ-email",
  },
  {
    nom: "telephone",
    libelle: "Téléphone",
    type: "tel",
    autoComplete: "tel",
    testId: "champ-telephone",
  },
  {
    nom: "rue",
    libelle: "Rue",
    large: true,
    autoComplete: "street-address",
    testId: "champ-rue",
  },
  {
    nom: "codePostal",
    libelle: "Code postal",
    inputMode: "numeric",
    autoComplete: "postal-code",
    testId: "champ-code-postal",
  },
  {
    nom: "ville",
    libelle: "Ville",
    autoComplete: "address-level2",
    testId: "champ-ville",
  },
];

export type ProprietesChampsClient = {
  /** Saisie à afficher, par nom de champ (fiche relue, ou saisie gardée après un refus). */
  valeurs?: Record<string, string>;
  /** Erreurs du serveur, par nom de champ (« Le nom est obligatoire. »). */
  erreurs?: Record<string, string>;
  /** Envoi en cours : champs en lecture seule. */
  enCours?: boolean;
  /** Préfixe des identifiants, pour poser plusieurs formulaires dans une page. */
  prefixe?: string;
};

/** Champs d'une fiche client à créer ou modifier, vides, remplis, en cours ou refusés. */
export function ChampsClient(proprietes: ProprietesChampsClient) {
  const { valeurs = {}, erreurs = {}, enCours = false } = proprietes;
  const prefixe = proprietes.prefixe ?? "client";
  return CHAMPS_CLIENT.map((champ) => (
    <ChampFormulaire
      key={champ.nom}
      {...champ}
      id={`${prefixe}-${champ.nom}`}
      valeur={valeurs[champ.nom]}
      erreur={erreurs[champ.nom]}
      lectureSeule={enCours}
    />
  ));
}
