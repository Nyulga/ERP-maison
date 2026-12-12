// Gabarit « Formulaire » (nouveau ou modifier un client, un chantier), tel que validé par le
// PO dans docs/design-system.md, « Layout and page templates » (leçon DS-04). Des
// emplacements nommés, aucun contenu métier : une carte, le titre à gauche et
// « * obligatoire » à droite, l'erreur générale en alerte au-dessus des champs, les champs
// sur deux colonnes, puis les actions en bas à gauche — la principale d'abord, « Annuler »
// ensuite. `AnnulerFormulaire` est ce « Annuler », le même pour tous les formulaires. La
// carte fait 880 px au plus, alignée à gauche : sur grand écran, des champs étirés sur toute
// la largeur se lisent mal (décision du PO, 2026-12-12).
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
} from "@/components/ui/card";

export type ProprietesGabaritFormulaire = {
  /** Titre de l'écran, en `h1` dans l'en-tête de la carte (« Nouveau client »). */
  titre: string;
  /** Action du formulaire : l'action serveur (ou celle de `useActionState`). */
  action: (formulaire: FormData) => void | Promise<void>;
  /** Erreur générale, en alerte au-dessus des champs ; l'erreur d'un champ reste sous lui. */
  alerte?: ReactNode;
  /**
   * Les champs, posés sur deux colonnes ; un champ long prend toute la largeur
   * (`col-span-full`, propriété `large` de `ChampFormulaire`).
   */
  champs: ReactNode;
  /** Action principale, en bas à gauche (« Enregistrer le client »). */
  actionPrincipale: ReactNode;
  /** « Annuler », juste après l'action principale (`AnnulerFormulaire`). */
  annuler: ReactNode;
  /** Envoi en cours : le formulaire est annoncé occupé. */
  enCours?: boolean;
};

/** Mention des champs obligatoires, à droite du titre. */
function MentionObligatoire() {
  return (
    <CardAction className="text-note text-texte-2">
      <span aria-hidden className="font-extrabold text-danger">
        *
      </span>{" "}
      obligatoire
    </CardAction>
  );
}

/** Écran de formulaire : une carte, ses champs sur deux colonnes et ses actions. */
export function GabaritFormulaire(proprietes: ProprietesGabaritFormulaire) {
  return (
    <Card className="w-full max-w-220">
      <CardHeader>
        <h1 className="text-intertitre leading-snug font-bold tracking-[-0.01em]">
          {proprietes.titre}
        </h1>
        <MentionObligatoire />
      </CardHeader>
      <CardContent className="pt-1">
        <form
          action={proprietes.action}
          noValidate
          aria-busy={proprietes.enCours || undefined}
          className="flex flex-col gap-4"
        >
          {proprietes.alerte}
          <div className="grid grid-cols-1 gap-x-3 gap-y-3.5 sm:grid-cols-2">
            {proprietes.champs}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {proprietes.actionPrincipale}
            {proprietes.annuler}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export type ProprietesAnnulerFormulaire = {
  /** Où mène « Annuler » (la liste d'où l'on vient). */
  href: string;
  /** Envoi en cours : le lien devient un bouton inactif, on ne quitte pas en plein envoi. */
  enCours?: boolean;
};

/** Bouton « Annuler » du formulaire : un lien, sauf pendant l'envoi où il devient inactif. */
export function AnnulerFormulaire({
  href,
  enCours = false,
}: ProprietesAnnulerFormulaire) {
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
