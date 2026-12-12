// Un champ de formulaire complet (règle `formulaires-accessibles`) : label relié, astérisque
// visible et `required` pour les lecteurs d'écran, erreur sous le champ, reliée par
// `aria-describedby` et annoncée (`role="alert"`). Le message vient du serveur, tel quel.
// Plus l'erreur générale d'un formulaire, en alerte compacte au-dessus des champs.
import { TriangleAlert } from "lucide-react";
import type { HTMLInputAutoCompleteAttribute } from "react";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/classes";

/** Fonction de formulaire : une action serveur, ou celle rendue par `useActionState`. */
export type ActionFormulaire = (formulaire: FormData) => void | Promise<void>;

export type ProprietesChampFormulaire = {
  /** Identifiant unique dans la page ; l'erreur prend `<id>-erreur`. */
  id: string;
  /** Nom du champ dans le `FormData` envoyé à l'action. */
  nom: string;
  libelle: string;
  type?: "text" | "email" | "tel" | "password" | "search";
  valeur?: string;
  erreur?: string;
  requis?: boolean;
  /** Pendant l'envoi : le champ reste lisible mais ne se modifie plus. */
  lectureSeule?: boolean;
  /** Occupe toute la largeur de la grille du formulaire. */
  large?: boolean;
  /** Erreur commune affichée ailleurs (connexion), décrivant aussi ce champ. */
  decritPar?: string;
  autoComplete?: HTMLInputAutoCompleteAttribute;
  inputMode?: "numeric" | "email" | "tel" | "text";
  placeholder?: string;
  testId?: string;
};

/** Message d'erreur d'un champ, relié à lui par son identifiant. */
function MessageErreur({ id, message }: { id: string; message: string }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-center gap-1.5 text-note font-semibold text-danger"
    >
      <TriangleAlert aria-hidden className="size-3.75 shrink-0" />
      {message}
    </p>
  );
}

/** Label, champ et erreur éventuelle, toujours reliés de la même façon. */
export function ChampFormulaire(proprietes: ProprietesChampFormulaire) {
  const {
    id,
    nom,
    libelle,
    type = "text",
    valeur,
    erreur,
    requis,
  } = proprietes;
  const idErreur = `${id}-erreur`;
  return (
    <div className={cn(proprietes.large && "col-span-full")}>
      <Label htmlFor={id}>
        {libelle}
        {requis ? (
          <span aria-hidden className="font-extrabold text-danger">
            *
          </span>
        ) : null}
      </Label>
      <Input
        id={id}
        name={nom}
        type={type}
        defaultValue={valeur}
        required={requis}
        readOnly={proprietes.lectureSeule}
        autoComplete={proprietes.autoComplete}
        inputMode={proprietes.inputMode}
        placeholder={proprietes.placeholder}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? idErreur : proprietes.decritPar}
        data-testid={proprietes.testId}
      />
      {erreur ? <MessageErreur id={idErreur} message={erreur} /> : null}
    </div>
  );
}

export type ProprietesAlerteFormulaire = {
  /** Refus du serveur qui ne vise aucun champ ; sans message, rien ne s'affiche. */
  message?: string;
  /** Identifiant, quand des champs y renvoient (`decritPar` de la connexion). */
  id?: string;
  testId?: string;
};

/**
 * Erreur générale d'un formulaire, au-dessus des champs (gabarit Formulaire, connexion) :
 * une seule façon de la montrer, au lieu d'une alerte recomposée dans chaque formulaire.
 */
export function AlerteFormulaire({
  message,
  id,
  testId,
}: ProprietesAlerteFormulaire) {
  if (!message) return null;
  return (
    <Alert variant="destructive" taille="compacte" id={id} data-testid={testId}>
      <TriangleAlert aria-hidden />
      <p className="col-start-2">{message}</p>
    </Alert>
  );
}
