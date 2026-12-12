---
validated: yes
track: chore
---
# Plan — Chore crud-design-system

Branch: `chore/crud-design-system`

## Goal
« Passe le CRUD de référence dans le design system » (leçon DS-06) : les écrans clients (s02)
et la connexion suivent le layout, les gabarits, les blocs et les rules de
`.claude/rules/01-ecrans/`, sans changer leur comportement.

## Done when
- `/clients` est sur le gabarit Liste ; `/clients/nouveau` et `/clients/[id]` (modifier) sur le
  gabarit Formulaire ; `/connexion` sur le gabarit Public — chacun avec les blocs et composants
  du design system (`docs/design-system.md`), aucun composant ni jeton inventé.
- Les vérifications des trois rules d'interface ne trouvent plus rien sur ces écrans : couleur
  ou taille en dur 0 ligne ; `<button>` fait main 0 ligne hors `src/app/(app)/page.tsx`
  (accueil, hors périmètre) ; page connectée sans gabarit 0 hors l'accueil ; `<main>` posé par
  une page connectée 0.
- Comportement inchangé : les 18 `data-testid` des écrans gardés ; `git diff dev -- e2e src/modules`
  vide ; `e2e/clients.spec.ts`, `connexion.spec.ts`, `accueil.spec.ts` verts.
- Cas difficiles ouverts dans Chromium, à 390 et 1440 px, en clair et en sombre, captures dans
  `.ztp/evidence/crud-design-system/` : nom de client très long, liste vide, recherche sans
  résultat, erreur à l'enregistrement (champ obligatoire vide, e-mail déjà pris), erreur de
  connexion. Ce qui n'a pas pu être ouvert est dit.
- Chaque défaut trouvé a sa correction dans un jeton, un bloc, un gabarit ou une rule (jamais
  dans l'écran seul), listée dans le rapport ; `docs/design-system.md` (et la vitrine touchée)
  à jour dans le même commit.

## Files
- `src/app/(app)/clients/**`, `src/app/(public)/connexion/**`
- `src/components/blocs/**`, `src/components/gabarits/**`, `src/components/ui/**`,
  `src/components/coque/**` — seulement pour corriger un défaut révélé (pas de refonte)
- `src/app/jetons.css`, `src/app/globals.css`, `src/lib/classes.ts` — un jeton corrigé ou ajouté
  après accord du PO (écart)
- `.claude/rules/01-ecrans/*.md` — une ligne de rule qui manquait
- `docs/design-system.md`, `docs/design/*.html`, `docs/plans/crud-design-system.md`

## Escalation check
- Code produit qui change de comportement : non (apparence seule ; actions serveur, services,
  validations et routes inchangés).
- Migration : non. Autorisation : non (`exigerSession` reste où il est). Contrat d'API : non.
- Règle métier : non. Dépendance ajoutée ou montée : non — un composant shadcn manquant est un
  écart à demander au PO, pas un ajout silencieux.

## Verification
Une fois chacun : `pnpm verifier` et `pnpm typecheck` (hook de commit) ; les commandes
« Comment vérifier » des trois rules d'interface ; `Sandbox reset` puis `pnpm test:e2e`
(les trois specs, filet du comportement inchangé, `DATABASE_URL` sur `erp_e2e`) ; le contrôle
visuel des cas difficiles ci-dessus. Pas de `pnpm test` (aucun module touché), pas de build
(aucune route ne bouge).

## Tasks (ordered)
1. [x] Liste `/clients` sur le gabarit Liste, avec ses états (vide, sans résultat), testids gardés.
2. [x] Formulaires nouveau / modifier sur le gabarit Formulaire, erreurs par champ et générale.
3. [x] Connexion sur le gabarit Public avec son bloc.
4. [x] Vérifications des rules : 0 ligne (hors accueil).
5. [x] Cas difficiles ouverts (390 / 1440, clair / sombre) ; défauts corrigés dans le système.
6. [x] `docs/design-system.md` à jour ; e2e verts ; rapport des défauts et corrections.
