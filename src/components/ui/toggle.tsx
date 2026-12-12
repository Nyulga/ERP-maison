"use client";
// Interrupteur du design system (shadcn/ui sur Radix, habillé d'après les « filtres » de
// docs/design/blocs.html) : une pastille de texte secondaire, pleine de la couleur
// principale quand elle est active. Sert surtout dans `ToggleGroup` (filtres de liste).
import { cva, type VariantProps } from "class-variance-authority";
import { Toggle as TogglePrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/classes";

const toggleVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full text-[13.5px] font-bold whitespace-nowrap text-texte-2 transition-colors duration-200 ease-sortie outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-border bg-card",
      },
      size: {
        default: "h-8.5 min-w-8.5 px-4",
        sm: "h-7.5 min-w-7.5 px-3",
        lg: "h-10 min-w-10 px-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

/** Bouton à deux positions (activé / désactivé), annoncé comme tel par Radix. */
function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
