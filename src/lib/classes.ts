// Assemblage des classes Tailwind des composants (design system, ADR 024). shadcn/ui appelle
// ce fichier `utils` : le nom est interdit ici (règle `principes`), d'où `classes`.
import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Noms de l'échelle de tailles de texte (`--text-*` de `src/app/globals.css`), à garder en
 * phase avec elle. Sans cette liste, tailwind-merge lit `text-note` comme une couleur et
 * l'efface face à `text-texte-2` : la taille disparaîtrait sans erreur.
 */
const TAILLES_DE_TEXTE = [
  "micro",
  "petit",
  "mini",
  "note",
  "detail",
  "tableau",
  "corps",
  "fort",
  "intertitre",
  "pastille",
  "chiffre",
  "total",
  "verre",
  "titre",
  "marge",
  "bandeau",
  "indicateur",
];

const fusionner = extendTailwindMerge({
  extend: { theme: { text: TAILLES_DE_TEXTE } },
});

/**
 * Combine des classes conditionnelles et résout les conflits Tailwind (la dernière gagne) :
 * un composant garde ses classes par défaut et accepte celles que lui passe un écran.
 */
export function cn(...classes: ClassValue[]) {
  return fusionner(clsx(classes));
}
