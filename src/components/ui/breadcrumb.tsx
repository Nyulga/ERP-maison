// Fil d'Ariane du design system (shadcn/ui, habillé d'après le « fil » de
// docs/design/app.html) : 13,5 px demi-gras en texte secondaire, la page courante en
// couleur de texte principale.
import { ChevronRight, MoreHorizontal } from "lucide-react";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/classes";

/** Navigation « où suis-je » en haut d'un écran. */
function Breadcrumb({ ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label="Fil d'Ariane" data-slot="breadcrumb" {...props} />;
}

/** Liste ordonnée des niveaux. */
function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-2 text-[13.5px] font-semibold break-words text-texte-2",
        className,
      )}
      {...props}
    />
  );
}

/** Un niveau. */
function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  );
}

/** Lien vers un niveau parent. */
function BreadcrumbLink({
  asChild,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "a";

  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        "underline-offset-[3px] transition-colors duration-200 ease-sortie hover:text-foreground hover:underline",
        className,
      )}
      {...props}
    />
  );
}

/** Le niveau où l'on se trouve. */
function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn("font-bold text-foreground", className)}
      {...props}
    />
  );
}

/** Séparateur décoratif entre deux niveaux. */
function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  );
}

/** Niveaux intermédiaires repliés. */
function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">Plus de niveaux</span>
    </span>
  );
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};
