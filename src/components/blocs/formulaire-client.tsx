// Bloc « formulaire client » (s02, docs/design/blocs.html) : nom et e-mail obligatoires,
// téléphone et adresse facultatifs, sur deux colonnes. Chaque erreur s'écrit sous son champ,
// avec le message exact du serveur. Le bloc n'appelle rien : il reçoit son `action`, les
// valeurs à afficher, les erreurs par champ et l'état d'envoi.
import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ActionFormulaire,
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

export type ProprietesFormulaireClient = {
  action: ActionFormulaire;
  /** « Nouveau client » à la création, le nom du client à la modification. */
  titre: string;
  /** Saisie à afficher, par nom de champ (fiche relue, ou saisie gardée après un refus). */
  valeurs?: Record<string, string>;
  /** Erreurs du serveur, par nom de champ (« Le nom est obligatoire. »). */
  erreurs?: Record<string, string>;
  /** Refus qui ne vise aucun champ en particulier. */
  message?: string;
  /** Envoi en cours : champs en lecture seule, boutons inactifs. */
  enCours?: boolean;
  /** Où mène « Annuler » (la liste des clients). */
  hrefAnnuler: string;
  /** Préfixe des identifiants, pour poser plusieurs formulaires dans une page. */
  prefixe?: string;
};

/** Bouton « Annuler » : un lien, sauf pendant l'envoi où il devient inactif. */
function BoutonAnnuler({ href, enCours }: { href: string; enCours: boolean }) {
  if (enCours) {
    return (
      <Button type="button" variant="outline" disabled>
        Annuler
      </Button>
    );
  }
  return (
    <Button asChild variant="outline">
      <Link href={href}>Annuler</Link>
    </Button>
  );
}

/** Fiche client à créer ou modifier, dans ses états vide, rempli, en cours et refusé. */
export function FormulaireClient(proprietes: ProprietesFormulaireClient) {
  const {
    action,
    titre,
    valeurs = {},
    erreurs = {},
    enCours = false,
  } = proprietes;
  const prefixe = proprietes.prefixe ?? "client";
  return (
    <Card>
      <CardHeader>
        <CardTitle>{titre}</CardTitle>
        <CardAction className="text-[13px] text-texte-2">
          <span aria-hidden className="font-extrabold text-danger">
            *
          </span>{" "}
          obligatoire
        </CardAction>
      </CardHeader>
      <CardContent className="pt-1">
        <form
          action={action}
          noValidate
          aria-busy={enCours || undefined}
          className="flex flex-col gap-4"
        >
          {proprietes.message ? (
            <Alert variant="destructive" taille="compacte">
              <TriangleAlert aria-hidden />
              <p className="col-start-2">{proprietes.message}</p>
            </Alert>
          ) : null}
          <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
            {CHAMPS_CLIENT.map((champ) => (
              <ChampFormulaire
                key={champ.nom}
                {...champ}
                id={`${prefixe}-${champ.nom}`}
                valeur={valeurs[champ.nom]}
                erreur={erreurs[champ.nom]}
                lectureSeule={enCours}
              />
            ))}
          </div>
          <div className="flex gap-2.5">
            <Button
              type="submit"
              enCours={enCours}
              libelleEnCours="Enregistrement…"
              data-testid="bouton-enregistrer"
            >
              Enregistrer le client
            </Button>
            <BoutonAnnuler href={proprietes.hrefAnnuler} enCours={enCours} />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
