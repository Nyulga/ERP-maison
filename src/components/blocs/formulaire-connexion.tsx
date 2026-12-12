// Bloc « formulaire de connexion » (s01, docs/design/blocs.html) : carte avec l'entreprise,
// le titre, l'e-mail, le mot de passe et le bouton. Un mauvais mot de passe et un e-mail
// inconnu donnent le même message, qui ne désigne aucun champ : il décrit les deux. Le bloc
// n'appelle rien lui-même : il reçoit son `action` et son état (erreur, envoi en cours).
import { TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { type ActionFormulaire, ChampFormulaire } from "./champ-formulaire";

export type ProprietesFormulaireConnexion = {
  action: ActionFormulaire;
  /** L'entreprise installée : son nom et ses initiales, déjà prêts. */
  entreprise: { nom: string; initiales: string };
  /** Message de refus du serveur (« E-mail ou mot de passe incorrect. »). */
  erreur?: string;
  /** E-mail déjà saisi, gardé après un refus. */
  email?: string;
  /** Envoi en cours : champs en lecture seule, bouton occupé. */
  enCours?: boolean;
  /** Préfixe des identifiants, pour poser plusieurs formulaires dans une page. */
  prefixe?: string;
  /** `h1` sur l'écran de connexion ; `h2` quand le bloc est montré dans une autre page. */
  niveauTitre?: "h1" | "h2";
};

/** En-tête de la carte : initiales de l'entreprise sur une tuile ambre, puis son nom. */
function Entreprise({ nom, initiales }: { nom: string; initiales: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        className="grid size-10.5 shrink-0 place-items-center rounded-lg bg-ambre text-[15px] font-extrabold tracking-[-0.02em] text-sur-ambre"
      >
        {initiales}
      </span>
      <p className="text-[14.5px] leading-snug font-bold">{nom}</p>
    </div>
  );
}

/** Formulaire de connexion d'un membre, dans ses états vide, en cours et refusé. */
export function FormulaireConnexion(proprietes: ProprietesFormulaireConnexion) {
  const { action, entreprise, erreur, enCours = false } = proprietes;
  const prefixe = proprietes.prefixe ?? "connexion";
  const Titre = proprietes.niveauTitre ?? "h1";
  const idErreur = `${prefixe}-erreur`;
  const decritPar = erreur ? idErreur : undefined;
  return (
    <Card className="gap-4.5 px-6 pt-6.5 pb-6">
      <Entreprise {...entreprise} />
      <Titre className="text-[22px] font-extrabold tracking-[-0.02em]">
        Connexion
      </Titre>
      <form
        action={action}
        noValidate
        aria-busy={enCours || undefined}
        className="flex flex-col gap-4"
      >
        {erreur ? (
          <Alert
            variant="destructive"
            taille="compacte"
            id={idErreur}
            data-testid="erreur-connexion"
          >
            <TriangleAlert aria-hidden />
            <p className="col-start-2">{erreur}</p>
          </Alert>
        ) : null}
        <ChampFormulaire
          id={`${prefixe}-email`}
          nom="email"
          libelle="E-mail"
          type="email"
          valeur={proprietes.email}
          autoComplete="username"
          placeholder="prenom.nom@entreprise.example.com"
          lectureSeule={enCours}
          decritPar={decritPar}
          testId="champ-email"
        />
        <ChampFormulaire
          id={`${prefixe}-mot-de-passe`}
          nom="motDePasse"
          libelle="Mot de passe"
          type="password"
          autoComplete="current-password"
          lectureSeule={enCours}
          decritPar={decritPar}
          testId="champ-mot-de-passe"
        />
        <Button
          type="submit"
          className="w-full"
          enCours={enCours}
          libelleEnCours="Connexion en cours…"
          data-testid="bouton-connexion"
        >
          Se connecter
        </Button>
      </form>
    </Card>
  );
}
