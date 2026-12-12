# ADR 024 — Style : Tailwind CSS, shadcn/ui, Lucide et next-themes

- Status: accepted
- Date: 2026-12-12
- Scope: framing

## Context
L'ADR 017 a livré s01 et s02 sans style, en attendant le design system. La direction visuelle
est maintenant choisie et validée par le PO (direction C « Couleur franche », palette bleu
électrique et ambre, `docs/design-system.md`) : il faut un outil d'écriture du style, une
bibliothèque de composants, un jeu d'icônes et une gestion du thème clair / sombre. Le projet
n'en a aucun. Une fois implémentés, ces choix coûtent cher à changer (leçon DS-03).

## Decision
- **Tailwind CSS v4** (avec `@tailwindcss/postcss` et `postcss`) écrit le style ; ses
  utilitaires lisent les jetons de `src/app/jetons.css` par `@theme inline`, jamais une
  valeur en dur.
- **shadcn/ui**, style `new-york` (primitives Radix), fournit les composants de base, copiés
  dans `src/components/ui/` et thémés par les jetons. Ses dépendances : `radix-ui`,
  `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`.
- **Lucide** (`lucide-react`) est le seul jeu d'icônes.
- **next-themes** pose la classe `dark` sur `<html>`, mémorise le choix et suit le réglage de
  l'ordinateur, sans flash au chargement.
- Emplacements : composants de base dans `src/components/ui/`, blocs du produit dans
  `src/components/blocs/`, la fonction `cn` dans `src/lib/classes.ts` (shadcn la nomme
  `utils`, nom interdit par la règle `principes` et `scripts/verifier-desactivations.mjs`).
  Seule la porte `src/app/` importe `src/components/` ; un module, `src/core/` ou un
  adaptateur ne l'importent jamais.

## Considered options
- CSS seul, composants maison — rejeté : l'accessibilité des éléments complexes (liste
  déroulante avec recherche, fenêtre modale, menu) serait à refaire et à tester à la main ;
  le PO a choisi shadcn/ui le 2026-12-12.
- CSS Modules — rejeté : aucun lien natif avec shadcn/ui, et les jetons seraient relus fichier
  par fichier au lieu d'un seul thème.
- shadcn/ui style `base-nova` (Base UI) — rejeté : `new-york` repose sur Radix, plus ancien
  et mieux connu des agents ; le rendu visuel vient de toute façon de nos jetons.
- Heroicons — rejeté : shadcn/ui utilise Lucide par défaut, et son trait fin et arrondi est
  celui des maquettes.
- Thème clair / sombre écrit à la main — rejeté : du code à maintenir et à tester pour un
  besoin que next-themes couvre, y compris le flash au chargement.

## Consequences
- Plus simple : une story compose ses écrans avec `src/components/ui/` et les blocs, sans
  écrire de CSS ; les deux thèmes viennent gratuitement des jetons.
- Plus difficile : les composants shadcn sont du code copié dans le dépôt ; ils passent les
  mêmes contrôles que le reste (`pnpm verifier`) et se mettent à jour à la main.
- À surveiller : sept dépendances de plus (audit de la CI) ; `next/font/google` télécharge la
  police au build, qui a donc besoin du réseau ; la règle de zone `formulaires-accessibles`
  renvoie au design system pour le détail visuel, à mettre à jour (DS-05).
