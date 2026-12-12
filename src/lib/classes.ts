// Assemblage des classes Tailwind des composants (design system, ADR 024). shadcn/ui appelle
// ce fichier `utils` : le nom est interdit ici (règle `principes`), d'où `classes`.
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combine des classes conditionnelles et résout les conflits Tailwind (la dernière gagne) :
 * un composant garde ses classes par défaut et accepte celles que lui passe un écran.
 */
export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes));
}
