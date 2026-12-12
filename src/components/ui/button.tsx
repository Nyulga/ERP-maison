// Bouton du design system (shadcn/ui, habillé d'après docs/design/blocs.html) : pastille,
// gras, 40 px de haut, rétrécit à 96 % à l'appui avec la courbe `--ressort`. L'état « en
// cours » ne fait rien tourner (aucune boucle, docs/design/references.md) : le bouton
// devient inactif et occupé, et son libellé dit ce qui se passe. Principal et teinté se
// vident pendant l'action (fond de carte, couleur au contour et au texte), comme le badge
// « En cours » : vidé = ça se passe, plein = prêt.
import { cva, type VariantProps } from "class-variance-authority";
import { Clock } from "lucide-react";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/classes";

const buttonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent text-tableau leading-5 font-bold whitespace-nowrap no-underline",
    "[transition:background-color_.18s_var(--sortie),border-color_.18s_var(--sortie),transform_.22s_var(--ressort)] active:scale-96",
    "motion-reduce:transition-none motion-reduce:active:scale-100",
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "disabled:pointer-events-none disabled:not-aria-busy:opacity-45 aria-busy:opacity-80",
    "aria-invalid:border-danger [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  ],
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-(--primaire-survol) aria-busy:border-primary aria-busy:bg-card aria-busy:text-primary aria-busy:opacity-100",
        destructive:
          "border-danger-trait bg-card text-danger-texte hover:border-danger",
        outline:
          "border-border bg-card text-foreground hover:border-marque-vif",
        secondary:
          "bg-marque-teinte text-marque-texte hover:border-marque-vif aria-busy:border-marque-vif aria-busy:bg-card aria-busy:opacity-100",
        ghost:
          "border-dashed border-border bg-transparent text-marque-texte hover:bg-marque-teinte",
        link: "h-auto px-0 text-marque-texte underline-offset-[3px] hover:underline",
        ambre: "bg-ambre text-sur-ambre hover:bg-ambre-fonce",
        verre:
          "border-sur-sombre/22 bg-sur-sombre/8 text-sur-sombre backdrop-blur-md hover:bg-sur-sombre/14",
      },
      size: {
        default: "h-10 px-4.5",
        xs: "h-7 gap-1 px-2.5 text-petit leading-4 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 px-3.5",
        lg: "h-11 px-6",
        icon: "size-10",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    compoundVariants: [
      { variant: "ghost", size: "default", class: "h-9 px-3.5" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ProprietesBouton = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Action en cours : bouton inactif et occupé (`aria-busy`), sans rien qui tourne. */
    enCours?: boolean;
    /** Libellé montré pendant l'action, précédé d'une horloge (« Envoi en cours… »). */
    libelleEnCours?: string;
  };

/** Contenu affiché : le libellé d'attente pendant l'action, sinon les enfants reçus. */
function contenuDuBouton({
  enCours,
  libelleEnCours,
  asChild,
  children,
}: ProprietesBouton) {
  if (!enCours || !libelleEnCours || asChild) return children;
  return (
    <>
      <Clock aria-hidden />
      {libelleEnCours}
    </>
  );
}

/**
 * Bouton d'action, en pastille. Variantes de la vitrine : `default` (principal : bleu en
 * clair, ambre en sombre), `secondary` (doux), `outline` (contour), `ghost` (discret, en
 * pointillé), `link`, `destructive` (bordé de rouge, jamais plein), `ambre`, et `verre`
 * (seulement sur un fond bleu nuit).
 */
function Button(proprietes: ProprietesBouton) {
  const {
    className,
    variant = "default",
    size = "default",
    asChild = false,
    enCours = false,
    libelleEnCours,
    disabled,
    children,
    ...props
  } = proprietes;
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || enCours}
      aria-busy={enCours || undefined}
      {...props}
    >
      {contenuDuBouton({ enCours, libelleEnCours, asChild, children })}
    </Comp>
  );
}

export { Button, buttonVariants };
