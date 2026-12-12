---
paths:
  - "**/src/app/**"
  - "**/src/components/**"
---
# Design system — jetons, composants, blocs, et que faire quand il manque une pièce (DS-05)

La source est `docs/design-system.md` (vitrines : `docs/design/`). Cette règle dit comment s'en
servir ; elle ne recopie aucune valeur : un jeton qui change ne change qu'à un endroit.

- **Lire `docs/design-system.md` avant de créer ou de modifier un écran**, puis la vitrine qui
  montre ce qu'on touche (`blocs.html` pour un bloc, `app.html` pour un écran).
- **Couleurs, tailles de texte, rayons, ombres et courbes viennent des jetons** : utilitaires
  Tailwind branchés sur `src/app/jetons.css` et `src/app/globals.css` (`bg-surface`,
  `text-texte-2`, `text-note`, `rounded-lg`, `shadow-carte`, `ease-sortie`). Aucune valeur en
  dur : ni `#hex`, `rgb()`, `oklch()`, ni `text-[13px]`, ni `style={{ color… }}`. Un
  `color-mix()` n'est admis qu'entre jetons (`var(--…)`).
- **Un écran se compose** des gabarits (`src/components/gabarits/`), des blocs du produit
  (`src/components/blocs/`) et des composants de base (`src/components/ui/`), dans l'ordre :
  ce qui existe déjà au niveau le plus haut sert d'abord.
- **Une variante étend le composant existant** (une entrée de plus dans son `cva`, une prop) ;
  jamais une copie sous un autre nom (`BoutonRouge`, `badge-devis-2.tsx`).
- **Le sens des couleurs est fixé** (exemple : badges de `docs/design/blocs.html`) :
  - **ambre plein** = c'est acquis ou c'est ici : le devis « Payé », la page courante du menu ;
    **bordé d'ambre** = ça se passe en ce moment : le chantier « En cours » ;
  - **bleu** = l'action principale de la page (ambre en thème sombre) ;
  - **rouge plein** = un problème à voir tout de suite (marge négative, ligne sans prix, icône
    d'alerte) ; un bouton de suppression (`destructive`) est seulement **bordé** de rouge,
    pour ne jamais crier plus fort que l'action principale ;
  - l'état d'un devis ou d'un chantier passe par `BadgeEtatDevis` / `BadgeStatutChantier`,
    jamais par une couleur choisie dans l'écran.
- **Il manque une pièce (couleur, taille, composant, bloc, état) → c'est un écart.** S'arrêter,
  l'écrire dans « Design system gaps » du `design.md` de la story, et demander au PO :
  « J'ajoute le jeton `<nom>` ? ». Jamais combler en douce avec une valeur locale.
- **Un écart accepté s'ajoute une fois, pour tous** : le jeton dans `jetons.css` /
  `globals.css` (une taille `--text-*` aussi dans `TAILLES_DE_TEXTE` de `src/lib/classes.ts`),
  le composant à sa place, `docs/design-system.md` et la vitrine concernée, **dans le même
  commit**.
- **Les classes se combinent par `cn()`** (`@/lib/classes`), jamais par `twMerge` ou `clsx`
  importés ailleurs.

## Comment vérifier

- Couleur ou taille en dur — aucune ligne ; la taille en dur comprend l'échelle par défaut
  de Tailwind (`text-sm`, `text-lg`…), hors des jetons `--text-*` :
  `grep -rnE '#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|oklch\(|text-\[[0-9.]+(px|rem)\]|\btext-(xs|sm|base|lg|[2-9]?xl)\b' src/app src/components --include='*.tsx' --include='*.ts'`
- Tailles déclarées des deux côtés — les deux listes sont identiques :
  `grep -oE '^\s+--text-[a-z]+' src/app/globals.css | grep -oE '[a-z]+$'` et
  `grep -oE '^\s+"[a-z]+",$' src/lib/classes.ts | grep -oE '[a-z]+'`
- `cn()` seul point de fusion — aucune ligne :
  `grep -rnE 'from "(tailwind-merge|clsx)"' src | grep -v 'src/lib/classes.ts'`
- À la relecture : chaque composant d'un écran figure dans l'inventaire de
  `docs/design-system.md` ; le diff n'ajoute aucun bloc recopié sous un autre nom ; tout
  jeton ajouté apparaît dans `docs/design-system.md` du même commit.

Candidat à un contrôle automatique (hook git ou lint, cours « L'architecture et ses
garde-fous ») : la première commande, qui doit tenir à chaque commit.

Anchor: src/app/jetons.css, src/app/globals.css, src/components/ui/button.tsx
