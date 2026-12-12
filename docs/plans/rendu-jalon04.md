---
validated: yes
track: chore
---
# Plan — Chore rendu-jalon04

Branch: `chore/rendu-jalon04`

## Goal
Rendre le livrable du jalon 04 (leçon DS-99) : le dépôt doit satisfaire les 7 critères de la grille
(audit indépendant du 2026-12-12 sur un clone propre de `dev` @ 28fdb9b), avec un README qui suffit
seul, et la landing Panorama-3D versionnée dans `landing/`.

## Done when
- **README.md** à la racine : ce que fait le projet ; prérequis (Node, pnpm 12.21.0, Docker,
  gitleaks) ; installer ; base (`docker compose up -d`) ; fichier d'environnement (chaque variable
  expliquée, aucune valeur secrète) ; migrer et créer le premier compte ; démarrer ; base de démo et
  son compte ; **tous les tests** (unitaires, intégration, migrations, E2E avec le navigateur
  Playwright, `erp_e2e` et le piège du port 3000, tests instables) ; qualité (`verifier`,
  `typecheck`, `build`) ; hooks et règles de contribution ; où sont les décisions (ADR, rules,
  design system, PRD, stories) ; la landing. **Preuve** : dans un clone propre neuf, chaque
  commande du README, suivie à la lettre et dans l'ordre, sort en 0 (liste et codes dans le relevé).
- **landing/** : la landing `Panorama-3D` (copie de `../ERP-Landings-DS07/Panorama-3D`), avec sa
  licence three.js ; s'ouvre depuis le README ; exclue du lint (ligne de `biome.json` ajoutée par
  le PO, fichier protégé).
- **ADR 025** — direction visuelle C « Couleur franche », bleu électrique et ambre, avec les
  options écartées (tour 1 A « Plan et cartouche », tour 2 A et B, autres palettes) et leur raison
  (sources : `docs/design/references.md`, `docs/design/directions/`, `docs/design-system.md`).
  **ADR 026** — stratégie de landing « produit d'abord » (décision du PO, DS-07), options écartées.
- **Build sans base** : `pnpm build` et `docker build` réussissent sans `DATABASE_URL` (la
  connexion est créée à la première requête, plus à l'import) ; comportement inchangé à
  l'exécution ; `docker run` puis `GET /` → réponse (redirection vers la connexion attendue).
- **Rules** : `00-general/principes.md` dit « une dépendance ajoutée est justifiée par un ADR » ;
  `tests/strategie.md` dit « chaque règle métier a son test » et place **chaque** règle à un seul
  niveau (règles 5 et 7 scindées) ; les vérifications des rules d'interface ne trouvent plus rien :
  bouton de déconnexion de l'accueil passé en `<Button>` (testid gardé), et exception écrite pour
  la route attrape-tout `[...introuvable]` dans `layout-gabarits.md`.
- **docs/foundation.md** rafraîchi : chaque item relancé avec sa sortie du jour (34 tests, ADR
  001 à 026, rules d'interface, chemin réel de l'installeur `~/tools/zero-to-prod/install.sh`).
- Garde-fous à poser par le PO (fichiers protégés, commandes données dans le rapport) :
  tests unitaires dans `.husky/pre-commit` ; `rm -rf` en `deny` dans `.claude/settings.json` ;
  `!landing` dans `biome.json`.
- `git diff dev -- src/modules e2e drizzle` vide ; `pnpm verifier`, `pnpm typecheck`, `pnpm test`,
  `pnpm build`, E2E verts.

## Files
- `README.md` (nouveau), `landing/**` (nouveau)
- `docs/decisions/025-*.md`, `docs/decisions/026-*.md` (nouveaux), `docs/foundation.md`
- `src/assemblage/base.ts` et, si nécessaire, `src/core/db/client.ts` (connexion à la demande)
- `src/app/(app)/page.tsx` (bouton de déconnexion en `<Button>`)
- `.claude/rules/00-general/principes.md`, `.claude/rules/tests/strategie.md`,
  `.claude/rules/01-ecrans/layout-gabarits.md`, `docs/plans/rendu-jalon04.md`

## Escalation check
- Comportement produit : non — connexion créée au premier usage au lieu de l'import (même base,
  mêmes requêtes) ; bouton de déconnexion habillé, même action et même testid.
- Migration, autorisation, contrat d'API, règle métier : non. Dépendance : non (three.js est un
  fichier statique de la landing, hors de l'appli, avec sa licence).

## Verification
Une fois chacun : `pnpm verifier`, `pnpm typecheck`, `pnpm test` ; `pnpm build` **sans**
`DATABASE_URL` ; `docker build` puis `docker run` (port libre, autre que 3000) ; E2E après
`Sandbox reset` (`DATABASE_URL` sur `erp_e2e`, `PORT` autre que 3000) ; commandes « Comment
vérifier » des 3 rules d'interface ; **clone propre neuf suivant le README à la lettre**, chaque
commande et son code dans le relevé. Le PO a un serveur sur le port 3000 (base `erp_demo`) : ne pas
y toucher.

## Tasks (ordered)
1. [x] Connexion à la demande : build et image sans base.
2. [x] Accueil : bouton de déconnexion en `<Button>` ; exception attrape-tout dans la rule.
3. [x] Rules : dépendance par ADR, chaque règle métier a son test, règles 5 et 7 scindées.
4. [x] ADR 025 (direction visuelle) et ADR 026 (landing produit d'abord).
5. [x] `landing/` (copie Panorama-3D + licence).
6. [x] README complet ; `docs/foundation.md` rafraîchi.
7. [x] Vérifications, dont le clone propre suivant le README ; commandes des fichiers protégés.
