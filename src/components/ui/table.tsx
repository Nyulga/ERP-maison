"use client";
// Tableau du design system (shadcn/ui, habillé d'après le « tableau » de
// docs/design/blocs.html) : en-têtes 12,5 px gras sur fond `surface-2` entre deux traits,
// cellules aérées, ligne survolée teintée, chiffres alignés (`tabular-nums`). Une cellule de
// montant reçoit `text-right` ; le tableau glisse horizontalement s'il est trop large.
import type * as React from "react";
import { cn } from "@/lib/classes";

/**
 * Tableau et son conteneur défilant ; il va d'un bord à l'autre de sa carte. Il garde au
 * moins 576 px de large : sur téléphone il défile de côté au lieu de couper les noms mot à mot.
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn(
          "w-full min-w-xl text-tableau leading-5 tabular-nums",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/** Ligne des intitulés de colonnes. */
function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:hover:bg-transparent", className)}
      {...props}
    />
  );
}

/** Corps du tableau ; la dernière ligne n'a pas de trait du bas (la carte le donne). */
function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

/** Pied du tableau (sous-total), sur fond `surface-2`. */
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t bg-surface-2 font-bold [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

/** Ligne ; le survol la teinte. Une ligne en défaut reçoit `bg-danger-fond`. */
function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b transition-colors duration-150 ease-sortie hover:bg-surface-2 data-[state=selected]:bg-surface-2 motion-reduce:transition-none",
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
      className={cn(
        "border-y bg-surface-2 px-3.5 py-2.5 text-left align-middle text-mini font-bold whitespace-nowrap text-texte-2",
        className,
      )}
      {...props}
    />
  );
}

/** Cellule. */
function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn("px-3.5 py-3.25 align-middle", className)}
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
