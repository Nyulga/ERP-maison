# Corrective work — s23-fix-liste-telephone

Source: GitHub issue #16 (Nyulga/ERP-maison) — « Listes en fiches sur téléphone, sans défilement de côté »
Source revision: created 2026-12-12
Retrieved at: 2026-12-12

> Execution brief for a defect, not product perimeter and not an intent.
> The tracker remains authoritative. Missing or conflicting requirements need human triage.

## Defect
Sur téléphone (390 px), la liste des clients est un tableau d'au moins 576 px
(`min-w-xl`, `src/components/ui/table.tsx:22`) qui défile de gauche à droite dans sa carte.
C'est la règle écrite aujourd'hui dans `docs/design-system.md` (« tableaux d'au moins 576 px
qui défilent de côté dans leur carte »). Le PO la refuse (session du 2026-12-12) : sur
téléphone, une liste se lit de haut en bas, sans défilement de côté.

## Acceptance criteria
- [ ] AC1 — À 390 px, chaque client de la liste s'affiche en fiche empilée : avatar et nom en
  évidence, puis l'e-mail, le téléphone et la ville ; toucher la fiche ouvre le client.
- [ ] AC2 — À 390 px et à 360 px, en clair et en sombre, ni la liste ni la page ne défilent de
  côté.
- [ ] AC3 — À 1440 px, le tableau des clients est inchangé (en-têtes, colonnes, ligne entière
  cliquable).
- [ ] AC4 — À 390 px, les états de la liste restent lisibles et cohérents avec les fiches :
  chargement (esquisse en fiches), vide, sans résultat, erreur, et la pagination.

## Complexity
2

## Dependencies
s02-gerer-clients (livrée) ; s22-fix-total-clients (fusionnée).

## Agentic notes
- Le motif est posé **dans le tableau du design system**, en variante, pour que les futures
  listes (chantiers, devis, catalogue) en héritent ; jamais une seconde liste recopiée.
- `docs/design-system.md` (« Themes and form factors », inventaire) est mis à jour dans le même
  commit : la règle « tableaux qui défilent de côté » est remplacée.
- Aucun changement de données, de règle métier ni de route.
