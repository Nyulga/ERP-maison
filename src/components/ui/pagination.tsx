// Pagination du design system (shadcn/ui, habillée d'après la « pagination » de
// docs/design/blocs.html) : des pastilles rondes de 36 px, bordées ; la page courante est
// pleine de la couleur principale. Les flèches « précédente » et « suivante » n'ont qu'une
// icône, nommée pour les lecteurs d'écran ; au bout de la liste, elles sont inactives.
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/classes";

/** Navigation entre les pages d'une liste. */
function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="Pages de la liste"
      data-slot="pagination"
      className={cn("flex", className)}
      {...props}
    />
  );
}

/** Rangée des pastilles. */
function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1.5", className)}
      {...props}
    />
  );
}

/** Une place dans la rangée. */
function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = {
  isActive?: boolean;
  /** Bout de la liste : la pastille reste visible mais ne mène nulle part. */
  inactif?: boolean;
  size?: "default" | "icon";
} & React.ComponentProps<"a">;

/** Lien vers une page ; la page courante est marquée `aria-current="page"`. */
function PaginationLink({
  className,
  isActive,
  inactif,
  href,
  ...props
}: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      aria-disabled={inactif || undefined}
      href={inactif ? undefined : href}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        "grid h-9 min-w-9 place-items-center rounded-full border bg-card px-1.5 font-bold text-foreground no-underline",
        "[transition:border-color_.18s_var(--sortie),transform_.22s_var(--ressort)] hover:border-marque-vif active:scale-94 motion-reduce:transition-none motion-reduce:active:scale-100",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground",
        "aria-disabled:pointer-events-none aria-disabled:opacity-45 [&_svg]:size-4.5",
        className,
      )}
      {...props}
    />
  );
}

/** Flèche vers la page précédente. */
function PaginationPrevious(
  props: React.ComponentProps<typeof PaginationLink>,
) {
  return (
    <PaginationLink aria-label="Page précédente" {...props}>
      <ChevronLeftIcon aria-hidden />
    </PaginationLink>
  );
}

/** Flèche vers la page suivante. */
function PaginationNext(props: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="Page suivante" {...props}>
      <ChevronRightIcon aria-hidden />
    </PaginationLink>
  );
}

/** Pages sautées entre deux numéros. */
function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-9 items-center justify-center text-texte-2",
        className,
      )}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">Autres pages</span>
    </span>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
};
