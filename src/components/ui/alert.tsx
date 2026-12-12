// Alerte du design system (shadcn/ui, habillée d'après l'« alerte-bloc » de
// docs/design/blocs.html) : un bandeau teinté, bordé, avec l'icône posée sur une tuile
// pleine. Quatre sens : `destructive` (problème), `attention`, `info` et `succes`. La taille
// `compacte` (erreur de connexion) garde l'icône seule, sans tuile.
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/classes";

const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-xl border text-tableau leading-5 has-[>svg]:grid-cols-[2rem_1fr] has-[>svg]:gap-x-3.5 [&>svg]:row-span-2 [&>svg]:box-border [&>svg]:rounded-md",
  {
    variants: {
      variant: {
        default:
          "bg-card text-card-foreground [&>svg]:bg-marque-teinte [&>svg]:text-marque-texte",
        destructive:
          "border-danger-trait bg-danger-fond text-danger-texte [&>svg]:bg-danger-plein [&>svg]:text-sur-sombre",
        attention:
          "border-alerte-trait bg-alerte-fond text-alerte [&>svg]:bg-alerte [&>svg]:text-card",
        info: "border-info-trait bg-info-fond text-info [&>svg]:bg-info [&>svg]:text-card",
        succes:
          "border-succes-trait bg-succes-fond text-succes [&>svg]:bg-succes [&>svg]:text-card",
      },
      taille: {
        normale: "px-4.5 py-4 [&>svg]:size-8 [&>svg]:p-1.75",
        compacte:
          "items-center rounded-lg px-3.5 py-2.5 font-bold has-[>svg]:grid-cols-[1.125rem_1fr] has-[>svg]:gap-x-2.5 [&>svg]:size-4.5 [&>svg]:bg-transparent [&>svg]:p-0 [&>svg]:text-current",
      },
    },
    defaultVariants: {
      variant: "default",
      taille: "normale",
    },
  },
);

/**
 * Message d'état dans la page. Un problème est annoncé tout de suite (`role="alert"`) ; les
 * autres sens sont polis (`role="status"`). Un `role` passé en propriété l'emporte.
 */
function Alert({
  className,
  variant,
  taille,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role={variant === "destructive" ? "alert" : "status"}
      className={cn(alertVariants({ variant, taille }), className)}
      {...props}
    />
  );
}

/** Première ligne de l'alerte, en gras appuyé (800) comme la vitrine. */
function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 font-extrabold", className)}
      {...props}
    />
  );
}

/** Explication et, au besoin, l'action qui règle le problème (« Réessayer »). */
function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid justify-items-start gap-2.5 [&_p]:leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription };
