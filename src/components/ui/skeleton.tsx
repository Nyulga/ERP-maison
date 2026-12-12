// Squelette de chargement (shadcn/ui, habillé d'après docs/design/blocs.html) : une forme
// grise qui garde la place du contenu attendu. **Immobile** : le `animate-pulse` d'origine est
// retiré, le client rejette tout effet en boucle (docs/design/references.md).
import type * as React from "react";
import { cn } from "@/lib/classes";

/** Esquisse d'une ligne de texte ; la largeur et la hauteur se règlent par `className`. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn("h-3 w-full rounded-full bg-surface-3", className)}
      {...props}
    />
  );
}

export { Skeleton };
