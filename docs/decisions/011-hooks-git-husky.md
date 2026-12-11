# ADR 011 — Hooks git avec Husky : contrôles avant le commit, le message et le push

- Status: accepted — partiellement remplacé par 012 (couche 1 durcie, garde-fous de l'agent) et 013 (les règles `git push -n` sont retirées : sur `push`, `-n` veut dire `--dry-run`)
- Date: 2026-12-11
- Scope: framing (chore hooks-husky)

## Context

`pnpm verifier` (ADR 010) et `pnpm typecheck` ne protègent que si quelqu'un les lance. Le PO
a fourni une « couche 1 » de hooks git, écrite pour un autre projet : elle doit être adaptée
à celui-ci — commandes qui se terminent (aucun mode watch), outils déjà retenus (Biome,
dependency-cruiser), et règle « `main` ne s'atteint que par pull request ».

## Decision

1. **Husky** installe les hooks : script `prepare: husky`, qui règle
   `core.hooksPath` sur `.husky/_` à chaque `pnpm install`. Sans dépôt git (image Docker),
   `husky` ne fait rien et ne casse pas l'installation.
2. **`.husky/pre-commit`**, dans cet ordre, du plus rapide au plus lent :
   - refus d'un commit sur la branche `main` ;
   - refus d'un fichier `.env*` indexé, sauf `.env.example` ;
   - refus de `package.json` indexé sans `pnpm-lock.yaml` ;
   - refus si `gitleaks` est absent du poste, avec la commande d'installation ;
   - `pnpm verifier`, puis `pnpm typecheck`, puis
     `gitleaks git --pre-commit --staged --redact --no-banner`.
3. **`.husky/commit-msg`** : `pnpm commitlint --edit "$1"`. `commitlint.config.mjs` étend
   `@commitlint/config-conventional` et limite les types à `feat`, `fix`, `test`, `chore`,
   `docs`, `refactor`.
4. **`.husky/pre-push`** : refus d'un push depuis `main` ou vers `main`, puis `pnpm build`,
   puis `pnpm test`.
5. **Biome** : `noFocusedTests` et `noSkippedTests` en erreur — un `it.only` ou un `it.skip`
   oublié ne passe pas `pnpm verifier`.
6. **dependency-cruiser**, règle `ecrans-sans-base` : `src/app/` n'importe ni `src/core/db/`
   ni un `*.repository.ts` (« Passe par un service. »).
7. **`.claude/settings.json`** (versionné) refuse aux agents `git commit` et `git push` avec
   `--no-verify` ou `-n` (`git push -n` retiré par l'ADR 013).

## Considered options

- **Tests unitaires en pre-commit (version du PO)** — écarté : la méthode commite les tests
  d'acceptation seuls et volontairement rouges (`test(<id>): acceptance tests`) avant le
  code ; un pre-commit qui lance les tests rendrait ce commit impossible. Les tests passent
  en pre-push, où la branche est complète.
- **`tsc --noEmit` seul** — écarté : sans `next typegen`, les types des routes générés par
  Next.js manquent ; `pnpm typecheck` fait les deux.
- **gitleaks facultatif (sauté s'il manque)** — écarté : un contrôle qui se saute en silence
  ne protège rien ; son absence bloque le commit.
- **ESLint `no-restricted-imports` pour interdire la base aux écrans (version du PO)** —
  écarté : un second linter à côté de Biome (ADR 007, ADR 010) ; dependency-cruiser vérifie
  déjà les frontières.
- **Hook de la méthode (`install.sh --hooks`, réglage `Secret scan`)** — non activé : il
  écrit lui aussi `core.hooksPath`. `Secret scan` reste `—`.
- **lefthook, simple-git-hooks** — écartés : Husky est la version du PO et suffit.

## Consequences

Plus simple :
- un commit qui ne passe pas `pnpm verifier`, le typage ou gitleaks est refusé sur le poste ;
- un message de commit hors format est refusé avant d'arriver dans l'historique.

Plus difficile :
- chaque commit dure le temps de `pnpm verifier` et de `pnpm typecheck` ; chaque push, celui
  d'un `pnpm build` et de `pnpm test` (les tests d'intégration demandent
  `docker compose up -d`) ;
- gitleaks doit être installé sur chaque poste.

À surveiller :
- cohabitation avec `install.sh --hooks` : Husky réécrit `core.hooksPath` à chaque
  `pnpm install`, et écraserait le hook de la méthode s'il était activé un jour ;
- `core.hooksPath` est commun à tous les worktrees du dépôt.
