---
validated: yes
track: chore
---
# Plan — Chore socle-tests

Branch: `chore/socle-tests`

Validé par le PO le 2026-12-11 (mode plan, leçon ST-04), avec un écart décidé ensuite :
**pas de scripts dans `package.json`** (fichier protégé, et le hook de commit refuse un
`package.json` indexé sans `pnpm-lock.yaml`, que des scripts ne modifient pas). Les commandes du
manifeste appellent les outils directement, comme `Sandbox reset`.

## Goal
Socle de tests en deux niveaux (leçon ST-04) : base de test locale en PostgreSQL 17 (ADR 023),
seed déterministe à deux comptes fictifs dans `erp_test`, commande de remise à zéro + seed, une
commande par niveau dans le manifeste ; test AC6 de s01 adapté au seed (accord du PO).

## Done when
- `docker-compose.yml` : `image: postgres:17`, volume `erp-postgres-17` monté sur
  `/var/lib/postgresql/data` ; ADR 023 écrit.
- `pnpm exec tsx scripts/reinitialiser-base-test.ts` (code 0) remet `erp_test` à zéro, migre, puis
  seed : 2 entreprises (« Studio A Démo », « Studio B Démo »), 2 chefs (`demo-chef-a@example.com`,
  `demo-chef-b@example.com`, mots de passe fictifs fixes), 3 clients par entreprise — constaté par
  la couche données, identique au 2e lancement. (Amendement du PO, 2026-12-11 : e-mails distincts
  de ceux des tests existants — `chef-a@`/`chef-b@` sont déjà pris par AC4 et
  `session-cloisonnee`, et l'e-mail d'un membre est unique sur l'instance. Aucun e-mail du seed
  ne doit apparaître dans un test.)
- Le seed passe **uniquement** par la couche données (`creerRepositoryEquipe(db).installer`,
  `creerRepositoryClients(db).creer`) : `grep` d'aucune requête SQL écrite dans le seed.
- Le reset **refuse** une URL qui n'est pas `erp_test` sur un hôte local (prouvé avec `erp` et un
  hôte distant, sans rien écrire).
- `scripts/e2e/url-base-e2e.ts` et `scripts/reinitialiser-base-e2e.ts` gardent leur comportement
  (logique commune extraite dans `scripts/base-locale.ts`).
- AC6 de `src/modules/equipe/equipe.repository.int.test.ts` devient « AC6 — une seconde
  installation est refusée et ne crée rien » : entreprise créée par
  `creerRepositoryEquipe(tx).installer(...)` dans la transaction annulée, puis `service.installer`
  refusé (`DEJA_INSTALLE`) et le chef proposé ne peut pas se connecter. Vert **avec et sans** seed.
- `pnpm exec vitest run --exclude "**/*.int.test.ts"` : aucun `*.int.test.ts`, tout vert ;
  `pnpm exec vitest run .int.test.ts` : seulement les `*.int.test.ts`, tout vert.
- `AGENTS.local.md`, « Project commands » : `Test unit: pnpm exec vitest run --exclude "**/*.int.test.ts"`,
  `Test integration: pnpm exec vitest run .int.test.ts`,
  `Test reset: pnpm exec tsx scripts/reinitialiser-base-test.ts` ; `Test` et `Test focused` inchangés.
- Docs à jour : `strategie.md` (« Données de test », ligne 7), `donnees-de-test.md` (comptes du
  seed), `docs/architecture.md` (PostgreSQL 17).

## Files
`docker-compose.yml`, `docs/decisions/023-postgresql-17.md`, `scripts/base-locale.ts`,
`scripts/e2e/url-base-e2e.ts`, `scripts/reinitialiser-base-e2e.ts`,
`scripts/reinitialiser-base-test.ts`, `scripts/seed/seed-base-test.ts`,
`src/modules/equipe/equipe.repository.int.test.ts` (AC6 seulement), `AGENTS.local.md`,
`.claude/rules/tests/strategie.md`, `.claude/rules/tests/donnees-de-test.md`, `docs/architecture.md`.

## Escalation check
Code produit qui change de comportement : non (scripts de test, configuration locale, un test).
Migration : non · autorisation : non · contrat d'API : non · règle métier : non · dépendance : non.

## Verification
Une fois, sur la base locale actuelle (le conteneur reste en 18 pendant le chore ; la bascule en
17 se fait après la fusion, avec l'accord du PO) : les commandes des points « Done when »
ci-dessus (reset ×2, garde ×2, unitaire, intégration, `Test focused` sur un fichier, AC6 sans seed
puis avec seed). Le hook de commit lance `pnpm verifier` et `pnpm typecheck`.

## Tasks (ordered)
1. [x] `docker-compose.yml` + ADR 023.
2. [x] `scripts/base-locale.ts` (garde et vider-migrer extraits) ; `url-base-e2e.ts` et
   `reinitialiser-base-e2e.ts` s'en servent.
3. [x] Seed `scripts/seed/seed-base-test.ts` + reset `scripts/reinitialiser-base-test.ts`
   (seed lancé sous `--conditions=react-server`, comme `scripts/installer.ts`).
4. [x] AC6 adapté.
5. [x] `AGENTS.local.md` (« Project commands ») et docs.
6. [x] Vérification ; commit `test: socle de tests à deux niveaux, seed et PostgreSQL 17`.
