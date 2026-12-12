# Corrective work — s22-fix-total-clients

Source: GitHub issue #13 (Nyulga/ERP-maison) — « Liste des clients : afficher le total »
Source revision: updatedAt 2026-12-12T14:56:18Z
Retrieved at: 2026-12-12T15:52:00Z

> Execution brief for a defect, not product perimeter and not an intent.
> The tracker remains authoritative. Missing or conflicting requirements need human triage.

## Defect
Le gabarit Liste du design system prévoit un compteur en haut à droite de la carte
(« 125 clients ») et, dans le pied, « Clients 51 à 100 sur 125 » avec une pagination par
numéros de page. La liste `/clients` n'affiche que « Page N » et le seul numéro de la page
courante : `PageDeClients` (module `clients-chantiers`) ne renvoie pas le nombre total de
clients. Visible sur la base de démonstration `erp_demo` (125 clients, 3 pages).

Écart avec l'issue : elle cite « Clients 1 à 20 sur 47 » ; la page compte en réalité 50
clients (`TAILLE_PAGE_CLIENTS`, règle déjà protégée). Les exemples ci-dessous suivent 50.
Le PO a demandé la pagination complète (numéros de page) avec le total (session du
2026-12-12).

## Acceptance criteria
- [ ] AC1 — La liste renvoie le nombre total de clients de l'entreprise de la session qui
  correspondent à la recherche ; un client d'une autre entreprise n'y est jamais compté.
- [ ] AC2 — Avec 125 clients, la page 2 affiche « 125 clients », « Clients 51 à 100 sur 125 »
  et les pages 1, 2 et 3, la page 2 étant la page courante.
- [ ] AC3 — Une recherche qui ne trouve qu'un client affiche « 1 client » et « Clients 1 à 1
  sur 1 ».
- [ ] AC4 — Au-delà de 7 pages, la pagination montre la première page, la dernière, la page
  courante et ses voisines, avec « … » entre les écarts.

## Complexity
2

## Dependencies
s02-gerer-clients (livrée) ; chore crud-corrections (fusionné, `0f123cd`).

## Agentic notes
- Le comptage applique **exactement** les filtres de la page (entreprise de la session, puis
  recherche normalisée) — règle `cloisonnement-et-roles`. Une requête de comptage, pas une
  boucle (règle `base-et-performance`).
- La page reste de 50 clients ; ni migration, ni nouvel écran, ni route, ni dépendance.
- Contrôle visuel sur `erp_demo` (règle `implementation-ui`).
