---
validated: yes
track: chore
---
# Plan — Chore base-demo

Branch: `chore/base-demo`

## Goal
Une base de démonstration `erp_demo`, remise à zéro et remplie par un script, assez fournie pour
regarder les écrans à chaque étape ; et la règle qui oblige chaque story à écran à y ajouter ses
données (demande du PO, 2026-12-12).

## Done when
- `pnpm exec tsx scripts/reinitialiser-base-demo.ts` crée `erp_demo` si elle manque, la vide, la
  migre et la remplit ; URL lue dans `DATABASE_URL_DEMO` ; refuse toute autre base et tout serveur
  non local (garde de `scripts/base-locale.ts`, comme `erp_test` et `erp_e2e`).
- Le seed (couche données seulement, une transaction, aucun aléatoire, données fictives en
  `example.com`) installe une entreprise de démo et son chef (identifiants fictifs connus,
  recopiés dans `donnees-de-test.md`), puis **au moins 120 clients**, soit au moins 3 pages
  (`TAILLE_PAGE_CLIENTS` = 50), variés : particuliers, entreprises, mairies et collèges ; au
  moins 3 noms très longs ; accents, apostrophes et ligatures (« L'Œuvre », « Hôtel-Dieu ») ;
  fiches incomplètes (sans téléphone, sans adresse) ; au moins 5 noms proches pour la recherche ;
  une saisie piégée (`'`, `%`, `_`).
- Lancé deux fois de suite : même nombre de clients, mêmes noms (relu en base et affiché).
- L'application lancée sur `erp_demo` (commande documentée) : connexion avec le compte de démo,
  `/clients` montre une page pleine et la pagination vers les suivantes — captures 1440 et 390 px
  dans `.ztp/evidence/base-demo/`.
- Documenté : la commande de remise à zéro et celle qui lance l'appli sur `erp_demo` dans
  `AGENTS.local.md` (conventions) ; `erp_demo` et son compte dans
  `.claude/rules/tests/donnees-de-test.md` ; dans `.claude/rules/01-ecrans/implementation-ui.md`,
  la ligne « une story qui ajoute ou change un écran ajoute ses données de démo au seed de démo ;
  son contrôle visuel se fait sur `erp_demo` ».
- Rien d'autre ne bouge : `git diff dev -- src e2e drizzle` vide ; `erp_test`, `erp_e2e` et la
  base de dev ne sont ni lues ni écrites.

## Files
- `scripts/reinitialiser-base-demo.ts` (nouveau), `scripts/seed/seed-demo.ts` (nouveau) et, si
  la limite de 250 lignes l'exige, `scripts/seed/donnees-demo-*.ts` (nouveaux)
- `scripts/base-locale.ts` — la constante `BASE_DEMO`, rien d'autre
- `AGENTS.local.md`, `.claude/rules/tests/donnees-de-test.md`,
  `.claude/rules/01-ecrans/implementation-ui.md`, `docs/plans/base-demo.md`

## Escalation check
- Code produit qui change de comportement : non (`src/` intact ; scripts d'outillage seulement).
- Migration : non (les migrations existantes sont appliquées, aucune créée). Autorisation, contrat
  d'API, règle métier : non. Dépendance : non — pas de script ajouté à `package.json` (fichier
  protégé) ; la commande est documentée telle quelle.

## Verification
Une fois chacun : `pnpm verifier` (Biome, frontières, duplication — `scripts/` est couvert) et
`pnpm typecheck` ; le script lancé deux fois, avec le compte des clients relu ; l'appli ouverte sur
`erp_demo` dans Chromium (connexion, liste, pagination), captures. Pas de `pnpm test` ni d'E2E :
`src/` et `e2e/` ne changent pas.

## Tasks (ordered)
1. [x] `BASE_DEMO` et `scripts/reinitialiser-base-demo.ts` (garde, création, migration, seed).
2. [x] Seed de démo : entreprise, chef, au moins 120 clients variés, déterministes.
3. [x] Deux passages, compte relu ; appli sur `erp_demo`, captures.
4. [x] Documentation : `AGENTS.local.md`, `donnees-de-test.md`, `implementation-ui.md`.
