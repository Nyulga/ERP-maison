---
validated: yes
track: chore
---
# Plan — Chore hooks-husky

Branch: `chore/hooks-husky`

## Goal
Couche 1 · hooks git avec Husky (version du PO, adaptée au projet) : chaque commande se
termine (pas de mode watch), et la vue n'importe jamais la base.

## Done when
- `husky`, `@commitlint/cli`, `@commitlint/config-conventional` en dépendances de
  développement ; script `prepare: husky` ; `git config core.hooksPath` vaut `.husky/_`.
- `.husky/pre-commit` : `pnpm verifier`, `pnpm typecheck`, puis `gitleaks git --pre-commit
  --staged` (option confirmée sur la version installée) ; si `gitleaks` est absent, le hook
  **refuse** le commit avec un message en français qui donne la commande d'installation.
- `.husky/commit-msg` : `pnpm commitlint --edit "$1"` ; `commitlint.config.mjs` étend
  `@commitlint/config-conventional`.
- `.husky/pre-push` : d'abord le refus d'un push sur `main` (message du PO), puis
  `pnpm build`, puis `pnpm test`.
- Ajouts du PO, dans `.husky/pre-commit` sauf mention : (A) Biome `noFocusedTests` et
  `noSkippedTests` en erreur (`biome.json`) ; (B) refus d'un fichier `.env*` indexé, sauf
  `.env.example` ; (C) refus d'un commit sur la branche `main` ; (D) refus si `package.json`
  est indexé sans `pnpm-lock.yaml` ; (E) commitlint limité aux types `feat`, `fix`, `test`,
  `chore`, `docs`, `refactor` ; (F) `.claude/settings.json` (nouveau, versionné) refuse aux
  agents `git commit`/`git push` avec `--no-verify` ou `-n`.
- Nouvelle règle dependency-cruiser `ecrans-sans-base` : `src/app/` n'importe ni
  `src/core/db/` ni un `*.repository.ts` (message « Passe par un service. »).
- **Chaque contrôle prouvé, une fois** (essais retirés ensuite, aucun commit d'essai gardé) :
  1. commit avec `// @ts-ignore` → refusé ; 2. commit avec un faux secret (clé de type AWS)
  → refusé par gitleaks ; 3. message `n'importe quoi` → refusé par commitlint ;
  4. import de `@/core/db/client` dans `src/app/page.tsx` → refusé par `pnpm boundaries` ;
  5. `.husky/pre-push` lancé sur une branche nommée `main` (dépôt jetable dans le
  scratchpad, pas le vrai) → refusé ; 6. pre-push avec un test cassé → refusé, puis vert ;
  7. **commit avec une erreur de typage → refusé** (objectif de la couche) ;
  8. `it.only` dans un test → refusé ; 9. `.env.local` forcé dans l'index → refusé ;
  10. commit sur une branche `main` (dépôt jetable) → refusé ; 11. `package.json` indexé
  seul → refusé ; 12. message `feature: x` → refusé par commitlint ;
  13. le commit du chore lui-même passe les trois hooks.
  La preuve de (F) se fait par lecture de `.claude/settings.json` (règles de refus
  présentes), un agent ne pouvant pas s'auto-tester sans risque.
- `docker build` réussit toujours (script `prepare` sans dépôt git dans l'image).
- ADR 011 : Husky, contenu de chaque hook, tests en pre-push (commit `test(<id>):
  acceptance tests` volontairement rouge), `pnpm typecheck` plutôt que `tsc --noEmit`,
  gitleaks obligatoire, ESLint remplacé par dependency-cruiser, cohabitation future avec
  `install.sh --hooks` (Husky réécrit `core.hooksPath` à chaque `pnpm install`).
- `AGENTS.local.md` : convention « Avant le commit » mise à jour ; `Secret scan` reste `—`
  (le hook de la méthode n'est pas activé) ; `install.sh` relancé.

## Files
- `package.json`, `pnpm-lock.yaml`, `commitlint.config.mjs` (nouveau)
- `.husky/pre-commit`, `.husky/commit-msg`, `.husky/pre-push` (nouveaux)
- `.dependency-cruiser.cjs`, `biome.json`, `.claude/settings.json` (nouveau)
- `Dockerfile` (seulement si `docker build` échoue à cause de `prepare`)
- `docs/decisions/011-hooks-git-husky.md` (nouveau), `docs/choix.md`, `docs/architecture.md`
- `.claude/rules/ecrans.md` (citer la règle `ecrans-sans-base`)
- `AGENTS.local.md`, `AGENTS.md` (reconstruit par `install.sh`)
- `docs/plans/hooks-husky.md`

## Escalation check
- Code produit qui change un comportement : non · migration : non · autorisation : non ·
  contrat d'API : non · règle métier : non.
- Dépendance d'exécution : **non** — husky et commitlint sont des dépendances de développement ;
  gitleaks est un outil installé sur le poste, hors du projet.

## Verification
Les 13 preuves de « Done when », une fois chacune ; `docker build -t erp-audiovisuel:hooks .`
→ exit 0 ; `bash D:/tools/zero-to-prod/install.sh --check` → exit 0. Le commit du chore
exécute lui-même pre-commit et commit-msg ; la preuve 6 exécute `pnpm build` et `pnpm test`.

## Tasks (ordered)
1. [x] Ajouter les dépendances, `pnpm exec husky init`, `commitlint.config.mjs`.
2. [x] Écrire les trois hooks ; ajouter la règle `ecrans-sans-base`.
3. [x] ADR 011, renvois dans `docs/choix.md`, `docs/architecture.md`, `.claude/rules/ecrans.md`,
       `AGENTS.local.md` ; relancer `install.sh`.
4. [x] Vérifier `docker build` (corriger le `Dockerfile` seulement si nécessaire).
5. [x] Ajouts A à F.
6. [x] Les 13 preuves, puis le commit du chore.
