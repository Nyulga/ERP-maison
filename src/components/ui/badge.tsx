// Badge du design system (shadcn/ui, habillé d'après docs/design/blocs.html) : une pastille
// avec un point de la couleur de l'encre, puis le mot. Les variantes d'état couvrent les
// devis (brouillon → payé), les chantiers (à venir, en cours, terminé) et les lignes du devis
// (quantité modifiée, sans prix). Seul « payé » est plein d'ambre ;
// « en cours » est bordé d'ambre, son texte en ambre foncé (lisible sur fond clair).
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/classes";

/** Point de couleur devant le mot : il reprend la couleur du texte du badge. */
const POINT =
  "py-0.75 pr-2.5 pl-2 before:size-1.75 before:shrink-0 before:rounded-full before:bg-current before:content-['']";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-mini font-bold whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&>svg]:pointer-events-none [&>svg]:size-3.25",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        destructive: "border-danger-trait bg-danger-fond text-danger",
        outline: "border-border text-foreground [a&]:hover:bg-accent",
        ghost: "text-texte-2 [a&]:hover:bg-accent",
        link: "text-marque-texte underline-offset-4 [a&]:hover:underline",
        brouillon: `${POINT} bg-brouillon-fond text-brouillon`,
        envoye: `${POINT} bg-envoye-fond text-envoye`,
        accepte: `${POINT} bg-accepte-fond text-accepte`,
        refuse: `${POINT} bg-refuse-fond text-refuse`,
        paye: `${POINT} bg-paye-fond text-paye`,
        avenir: `${POINT} bg-avenir-fond text-avenir`,
        encours: `${POINT} border-ambre text-ambre-texte`,
        termine: `${POINT} bg-termine-fond text-termine`,
        modifiee: "gap-1 px-2 text-petit leading-4 bg-alerte-fond text-alerte",
        sansPrix: "gap-1.25 px-2.25 bg-danger-plein text-sur-sombre",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/**
 * Pastille d'état ou d'étiquette. Pour un état de devis ou de chantier, préférer les blocs
 * `BadgeEtatDevis` et `BadgeStatutChantier`, qui portent aussi le libellé français.
 */
function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
