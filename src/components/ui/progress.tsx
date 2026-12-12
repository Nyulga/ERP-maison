"use client";
// Jauge du design system (shadcn/ui sur Radix, habillée d'après la « jauge » de
// docs/design/blocs.html) : piste `surface-3` de 10 px, remplissage bleu vif. La couleur du
// remplissage se change depuis l'appelant par `[&>[data-slot=progress-indicator]]:…`.
import { Progress as ProgressPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/classes";

/** Part déjà atteinte, de 0 à 100 ; la valeur arrive calculée, la jauge ne fait que l'afficher. */
function Progress({
  className,
  value,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        "relative h-2.5 w-full overflow-hidden rounded-full bg-surface-3",
        className,
      )}
      value={value}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full w-full flex-1 rounded-full bg-marque-vif transition-transform duration-500 ease-sortie motion-reduce:transition-none"
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
