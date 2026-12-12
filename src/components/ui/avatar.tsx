"use client";
// Avatar d'initiales (shadcn/ui sur Radix, habillé d'après docs/design/blocs.html) : un carré
// arrondi de 34 px, initiales en gras sur une des six couleurs `avatar-*`, mêmes couleurs
// dans les deux thèmes. La couleur est choisie par l'appelant (aucun calcul ici).
import { cva, type VariantProps } from "class-variance-authority";
import { Avatar as AvatarPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/classes";

const avatarVariants = cva(
  "group/avatar relative flex size-8.5 shrink-0 overflow-hidden rounded-md text-[12.5px] font-extrabold select-none data-[size=lg]:size-10 data-[size=sm]:size-6 data-[size=sm]:text-[10px]",
  {
    variants: {
      couleur: {
        neutre: "bg-surface-3 text-texte-2",
        sarcelle: "bg-avatar-sarcelle text-sur-sombre",
        violet: "bg-avatar-violet text-sur-sombre",
        rose: "bg-avatar-rose text-sur-sombre",
        bleu: "bg-avatar-bleu text-sur-sombre",
        orange: "bg-avatar-orange text-sur-sombre",
        ardoise: "bg-avatar-ardoise text-sur-sombre",
      },
    },
    defaultVariants: { couleur: "neutre" },
  },
);

/** Pastille d'un client ou d'un membre ; `couleur` choisit l'un des jetons `avatar-*`. */
function Avatar({
  className,
  size = "default",
  couleur,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> &
  VariantProps<typeof avatarVariants> & {
    size?: "default" | "sm" | "lg";
  }) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(avatarVariants({ couleur }), className)}
      {...props}
    />
  );
}

/** Photo éventuelle ; à défaut, `AvatarFallback` montre les initiales. */
function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full", className)}
      {...props}
    />
  );
}

/** Initiales, sur la couleur de l'avatar. */
function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-[inherit]",
        className,
      )}
      {...props}
    />
  );
}

/** Petite pastille posée dans le coin de l'avatar (présence, compteur). */
function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex size-2.5 items-center justify-center rounded-full bg-ambre text-sur-ambre ring-2 ring-background select-none [&>svg]:size-2",
        className,
      )}
      {...props}
    />
  );
}

/** Avatars qui se chevauchent (équipe d'un chantier). */
function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-card",
        className,
      )}
      {...props}
    />
  );
}

/** Nombre d'avatars masqués au bout d'un groupe (« +3 »). */
function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-8.5 shrink-0 items-center justify-center rounded-md bg-surface-3 text-[12.5px] font-extrabold text-texte-2 ring-2 ring-card [&>svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
};
