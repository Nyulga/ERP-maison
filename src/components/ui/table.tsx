"use client";
// Tableau du design system (shadcn/ui, habillé d'après le « tableau » de
// docs/design/blocs.html) : en-têtes 12,5 px gras sur fond `surface-2` entre deux traits,
// cellules aérées, ligne survolée teintée, chiffres alignés (`tabular-nums`). Une cellule de
// montant reçoit `text-right` ; le tableau glisse horizontalement s'il est trop large.
// Variante `enFichesSurTelephone` (s23-fix-liste-telephone) : sous 768 px (`md`), le même
// tableau se lit en fiches empilées, sans défilement de côté.
import * as React from "react";
import { cn } from "@/lib/classes";

/**
 * Vrai quand le tableau passe en fiches sous `md`. Chaque partie le lit pour s'empiler, au
 * lieu d'un second rendu de la liste : un seul DOM, donc des identifiants d'E2E uniques.
 */
const ContexteFiches = React.createContext(false);

/**
 * Rôles ARIA posés à la main en mode fiches : un `display: block` sur `table`, `tr` ou `td`
 * fait perdre la sémantique de tableau à certains navigateurs ; le rôle explicite la garde.
 * Sans la variante, rien n'est ajouté : le rendu des autres tableaux ne change pas.
 */
function useRoleFiches(role: React.AriaRole) {
  return React.useContext(ContexteFiches) ? role : undefined;
}

type ProprietesTable = React.ComponentProps<"table"> & {
  /** Sous `md`, chaque ligne devient une fiche, cellules l'une sous l'autre, en-têtes masqués. */
  enFichesSurTelephone?: boolean;
};

/**
 * Tableau et son conteneur défilant ; il va d'un bord à l'autre de sa carte. Il garde au
 * moins 576 px de large : là où il ne tient pas, il défile de côté au lieu de couper les noms
 * mot à mot. En fiches, ce plancher et ce défilement ne valent qu'à partir de `md`.
 */
function Table({
  className,
  enFichesSurTelephone = false,
  ...props
}: ProprietesTable) {
  return (
    <ContexteFiches value={enFichesSurTelephone}>
      <div
        data-slot="table-container"
        className={cn(
          "relative w-full",
          enFichesSurTelephone ? "md:overflow-x-auto" : "overflow-x-auto",
        )}
      >
        <table
          data-slot="table"
          role={enFichesSurTelephone ? "table" : undefined}
          className={cn(
            "w-full text-tableau leading-5 tabular-nums",
            enFichesSurTelephone ? "max-md:block md:min-w-xl" : "min-w-xl",
            className,
          )}
          {...props}
        />
      </div>
    </ContexteFiches>
  );
}

/** Ligne des intitulés de colonnes ; en fiches, gardée pour les seuls lecteurs d'écran. */
function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  const role = useRoleFiches("rowgroup");
  return (
    <thead
      data-slot="table-header"
      role={role}
      className={cn(
        "[&_tr]:hover:bg-transparent",
        role && "max-md:sr-only",
        className,
      )}
      {...props}
    />
  );
}

/** Corps du tableau ; la dernière ligne n'a pas de trait du bas (la carte le donne). */
function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  const role = useRoleFiches("rowgroup");
  return (
    <tbody
      data-slot="table-body"
      role={role}
      className={cn(
        "[&_tr:last-child]:border-0",
        role && "max-md:block",
        className,
      )}
      {...props}
    />
  );
}

/** Pied du tableau (sous-total), sur fond `surface-2`. */
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  const role = useRoleFiches("rowgroup");
  return (
    <tfoot
      data-slot="table-footer"
      role={role}
      className={cn(
        "border-t bg-surface-2 font-bold [&>tr]:last:border-b-0",
        role && "max-md:block",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Ligne ; le survol la teinte. Une ligne en défaut reçoit `bg-danger-fond`. En fiches, une
 * ligne est un bloc séparé du suivant par son trait du bas.
 */
function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  const role = useRoleFiches("row");
  return (
    <tr
      data-slot="table-row"
      role={role}
      className={cn(
        "border-b transition-colors duration-150 ease-sortie hover:bg-surface-2 data-[state=selected]:bg-surface-2 motion-reduce:transition-none",
        role && "max-md:block max-md:py-2.5",
        className,
      )}
      {...props}
    />
  );
}

/** Intitulé de colonne. */
function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      role={useRoleFiches("columnheader")}
      className={cn(
        "border-y bg-surface-2 px-3.5 py-2.5 text-left align-middle text-mini font-bold whitespace-nowrap text-texte-2",
        className,
      )}
      {...props}
    />
  );
}

/** Cellule ; en fiches, une ligne de la fiche, serrée contre la précédente. */
function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  const role = useRoleFiches("cell");
  return (
    <td
      data-slot="table-cell"
      role={role}
      className={cn(
        "px-3.5 py-3.25 align-middle",
        role && "max-md:block max-md:py-0.5",
        className,
      )}
      {...props}
    />
  );
}

/** Légende du tableau, lue par les lecteurs d'écran. */
function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-tableau leading-5 text-texte-2", className)}
      {...props}
    />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};
