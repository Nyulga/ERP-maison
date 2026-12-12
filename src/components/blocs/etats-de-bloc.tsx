// Pièces communes aux états des blocs (docs/design/blocs.html) : la tuile d'icône, l'état
// vide (cadre en pointillé, une phrase, une action), l'état d'erreur (alerte rouge avec
// « Réessayer ») et l'annonce du chargement pour les lecteurs d'écran. Chaque bloc les
// assemble au lieu de redessiner ses états.
import { RefreshCw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/classes";

/** Icône posée sur une tuile teintée de bleu ; `grande` pour un état vide. */
export function Tuile({
  children,
  grande = false,
}: {
  children: ReactNode;
  grande?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center bg-marque-teinte text-marque-texte [&>svg]:size-4.5",
        grande ? "mb-1 size-11 rounded-lg" : "size-8 rounded-md",
      )}
    >
      {children}
    </span>
  );
}

export type ProprietesEtatVide = {
  /** Icône Lucide de la tuile ; sans icône, pas de tuile (recherche sans résultat). */
  icone?: ReactNode;
  titre: string;
  texte: string;
  /** Boutons ou liens qui font sortir de l'état vide (« Nouveau client »). */
  actions?: ReactNode;
  /** `status` quand l'état vide répond à une action (une recherche) : il est annoncé. */
  role?: "status";
  /** Identifiant stable pour l'E2E (`liste-vide`), gardé d'un habillage à l'autre. */
  testId?: string;
};

/** Rien à montrer : dit pourquoi et propose la suite, au lieu d'un tableau vide. */
export function EtatVide({
  icone,
  titre,
  texte,
  actions,
  role,
  testId,
}: ProprietesEtatVide) {
  return (
    <div
      role={role}
      data-testid={testId}
      className="mx-4 mb-4 flex flex-col items-center gap-2 rounded-lg border border-dashed px-6 py-7.5 text-center"
    >
      {icone ? <Tuile grande>{icone}</Tuile> : null}
      <p className="text-fort font-bold">{titre}</p>
      <p className="max-w-[46ch] text-detail text-texte-2">{texte}</p>
      {actions ? (
        <div className="mt-2 flex flex-wrap justify-center gap-2.5">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export type ProprietesEtatErreur = {
  titre: string;
  texte: string;
  /** Adresse qui recharge les données ; sans elle ni `reessayer`, pas de « Réessayer ». */
  hrefReessayer?: string;
  /**
   * Relance le chargement sur place, sans changer d'adresse : le `retry` que Next.js donne à
   * un `error.tsx` (une adresse identique ne referait pas le rendu). L'emporte sur `href`.
   */
  reessayer?: () => void;
};

/** Bouton « Réessayer » : un lien vers l'adresse à recharger, ou la relance reçue. */
function BoutonReessayer({
  hrefReessayer,
  reessayer,
}: Pick<ProprietesEtatErreur, "hrefReessayer" | "reessayer">) {
  const contenu = (
    <>
      <RefreshCw aria-hidden />
      Réessayer
    </>
  );
  if (reessayer) {
    return (
      <Button type="button" variant="destructive" onClick={reessayer}>
        {contenu}
      </Button>
    );
  }
  if (!hrefReessayer) return null;
  return (
    <Button asChild variant="destructive">
      <Link href={hrefReessayer}>{contenu}</Link>
    </Button>
  );
}

/** Le chargement a échoué : alerte rouge, rassurante (rien n'est perdu), avec « Réessayer ». */
export function EtatErreur({
  titre,
  texte,
  hrefReessayer,
  reessayer,
}: ProprietesEtatErreur) {
  return (
    <Alert variant="destructive" className="mx-4 mb-4 w-auto">
      <TriangleAlert aria-hidden />
      <AlertTitle>{titre}</AlertTitle>
      <AlertDescription>
        <p>{texte}</p>
        <BoutonReessayer hrefReessayer={hrefReessayer} reessayer={reessayer} />
      </AlertDescription>
    </Alert>
  );
}

/**
 * Annonce invisible du chargement (`<output>`, rôle `status` implicite) : la forme
 * esquissée, elle, est cachée aux lecteurs d'écran.
 */
export function AnnonceChargement({ texte }: { texte: string }) {
  return <output className="sr-only">{texte}</output>;
}
