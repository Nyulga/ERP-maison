"use client";
// Étiquette d'un champ (shadcn/ui sur Radix, habillée d'après l'« étiquette » de
// docs/design/blocs.html) : 13 px, demi-gras, couleur du texte secondaire.
import { Label as LabelPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/classes";

/** Libellé relié à son champ par `htmlFor` ; un clic dessus donne le focus au champ. */
function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "mb-1.5 flex items-center gap-1 text-[13px] font-semibold text-texte-2 select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
