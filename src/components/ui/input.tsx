// Champ de saisie du design system (shadcn/ui, habillé d'après docs/design/blocs.html) :
// pastille de 40 px, fond `surface-2`, bordure fine qui bleuit au survol, fond de carte au
// focus. Un champ refusé (`aria-invalid`) passe en rouge ; un champ en lecture seule pendant
// un envoi s'estompe.
import type * as React from "react";
import { cn } from "@/lib/classes";

/** Champ d'une ligne ; son label et son erreur sont reliés par l'appelant (`ChampFormulaire`). */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-full border border-input bg-surface-2 px-3.5 text-tableau leading-5 text-foreground placeholder:text-texte-2",
        "transition-[border-color,background-color] duration-200 ease-sortie motion-reduce:transition-none",
        "hover:border-[color-mix(in_srgb,var(--marque-vif)_50%,var(--trait))]",
        "outline-none focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring",
        "aria-invalid:border-danger aria-invalid:bg-danger-fond",
        "read-only:cursor-progress read-only:opacity-70 disabled:cursor-not-allowed disabled:opacity-45",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-tableau file:leading-5 file:font-medium file:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
