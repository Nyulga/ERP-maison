# ADR 025 — Direction visuelle : C « Couleur franche », bleu électrique et ambre

- Status: accepted
- Date: 2026-12-12
- Scope: framing

## Context
Les écrans de s01 et s02 sont sortis sans style (ADR 017), en attendant le design system. Avant
d'écrire le moindre jeton, il fallait choisir l'allure du produit : c'est ce choix qui fixe les
couleurs, la police, les rayons et le ton de chaque écran à venir, et le changer une fois les
écrans habillés coûte une reprise de tout le design system. Le choix a été fait par le PO pendant
`/ztp-design-system` (leçons DS-01 et DS-02), le 2026-12-12, sur maquettes cliquables ; il
n'était écrit que dans `docs/design-system.md` (« Direction ») et `docs/design/references.md`.
Cet ADR le consigne avec les options écartées. Les outils de style qui l'implémentent relèvent
de l'ADR 024.

Le PO veut un **SaaS premium moderne** : un artisan qui ouvre l'ERP doit avoir envie de s'en
servir, pas l'impression de remplir un formulaire administratif. Références retenues, avec ce
qu'on en garde et ce qu'on en rejette (`docs/design/references.md`) : Linear, Stripe, Attio,
HeroUI / Magic UI, Untitled UI ; Animate UI figure aussi parmi les références du PO.

## Decision
**Direction C « Couleur franche », palette « bleu électrique et ambre »**
(`docs/design/directions/c.html`, `data-palette="bleu"`) :
- grandes surfaces bleu nuit (menu, bandeau), marque bleu électrique, accent **ambre** ;
- police Plus Jakarta Sans ; coins très arrondis ; verre dépoli ponctuel ;
- micro-interactions, jamais d'effet en boucle ;
- thème clair et thème sombre, tous deux livrés.

Les jetons, la typographie et les composants qui en découlent sont décrits dans
`docs/design-system.md` ; les vitrines validées sont `docs/design/design-system.html`,
`blocs.html` et `app.html`.

## Considered options
- **Tour 1 — A « Plan et cartouche »** (bleu marine sobre, esprit plan technique) — rejetée
  par le PO : jugée trop administrative, l'inverse du SaaS premium voulu. Maquette archivée hors
  du dépôt (`.ztp/evidence/design-system/tour-1/`, non versionné).
- **Tour 2 — A « Indigo nocturne »** (`docs/design/directions/a.html` : fond sombre par défaut,
  accent indigo, police Geist) — écartée : le tout sombre par défaut est ce que
  `docs/design/references.md` rejette de Linear ; un devis se relit en plein jour, sur un écran
  de bureau.
- **Tour 2 — B « Clarté lumineuse »** (`docs/design/directions/b.html` : fond clair, menu blanc,
  accent violet) — écartée : presque sans couleur, au rendu « kit standard » gris et violet que
  `docs/design/references.md` rejette d'Attio et d'Untitled UI ; le PO voulait « plusieurs
  couleurs ».
- **Direction C, autres palettes** essayées dans la même maquette (`data-palette` de `c.html`) :
  **sarcelle** (palette de départ), **indigo**, **aubergine**, **graphite** — écartées au profit
  du bleu électrique et de l'ambre, retenus par le PO après comparaison des cinq sur les mêmes
  écrans. Ne pas revenir à la sarcelle.

## Consequences
- Chaque écran part des jetons de `src/app/jetons.css` et des composants de `src/components/` ;
  aucune couleur ni taille en dur (règle `design-system`).
- Le thème sombre est un livrable : chaque écran se vérifie en clair et en sombre, au bureau et
  à 390 px (règle `implementation-ui`).
- Les maquettes de `docs/design/directions/` restent des références, jamais du code à copier.
- Changer de direction plus tard veut un nouvel ADR qui remplace celui-ci, et une reprise des
  jetons et des vitrines.
