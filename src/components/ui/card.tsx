// Carte du design system (shadcn/ui, habillée d'après docs/design/blocs.html) : surface,
// bordure fine, coins d'environ 20 px (`rounded-xl`) et ombre douce `shadow-carte`. La
// carte elle-même n'a pas de marge intérieure : l'en-tête, le contenu et le pied posent la
// leur, pour qu'un tableau puisse aller d'un bord à l'autre comme dans la vitrine.
import type * as React from "react";
import { cn } from "@/lib/classes";

/** Conteneur d'un bloc ; `survol` le soulève légèrement au passage de la souris. */
function Card({
  className,
  survol = false,
  ...props
}: React.ComponentProps<"div"> & { survol?: boolean }) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col rounded-xl border bg-card text-card-foreground shadow-carte",
        survol &&
          "transition-[transform,box-shadow,border-color] duration-200 ease-sortie hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--marque-vif)_45%,var(--trait))] hover:shadow-flottant motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
      {...props}
    />
  );
}

/** En-tête : titre et description à gauche, action éventuelle (`CardAction`) à droite. */
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min items-center gap-x-3 gap-y-0.5 px-5 pt-4.5 pb-3.5 has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        className,
      )}
      {...props}
    />
  );
}

/** Titre de la carte, au poids de la vitrine (700). */
function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "text-[16.5px] leading-snug font-bold tracking-[-0.01em]",
        className,
      )}
      {...props}
    />
  );
}

/** Ligne de contexte sous le titre. */
function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-[13px] text-texte-2", className)}
      {...props}
    />
  );
}

/** Élément placé à droite de l'en-tête (badge, bouton, légende). */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-center justify-self-end",
        className,
      )}
      {...props}
    />
  );
}

/** Corps de la carte, avec la marge intérieure de la vitrine. */
function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-5 pb-5", className)}
      {...props}
    />
  );
}

/** Pied de la carte, séparé du contenu par un trait (boutons d'ajout, pagination). */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center gap-2.5 border-t px-4 pt-3.5 pb-4",
        className,
      )}
      {...props}
    />
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
