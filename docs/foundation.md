# Foundation — ERP maison

> Written by /ztp-architect. Every item is run, not read: the command, its exit code, and the
> date. An item that does not apply says `n/a` and why. On a new project, every applicable
> item is green before the phase ends.

Toutes les commandes ont été exécutées le 2026-12-11 sous Windows 11, avec Node 26.13.1,
pnpm 12.21.0 et Docker 29.9.3.

| # | Check | Command | Result |
|---|---|---|---|
| 1 | Dependencies install and the project configures from a clean checkout | `pnpm install --frozen-lockfile` (copie propre des fichiers suivis) | exit 0 |
| 2 | The example test runs and passes | `pnpm test` (après `docker compose up -d`) | exit 0 · 3 passed (2 unitaires `env.test.ts`, 1 intégration PostgreSQL `client.int.test.ts`) |
| 3 | The type check passes — the compile step in a compiled language | `pnpm typecheck` | exit 0 |
| 4 | The linter passes | `pnpm lint` ; frontières : `pnpm boundaries` | exit 0 · exit 0 (et 3 violations volontaires détectées puis retirées : `core-independant`, `modules-sans-ecrans`, `module-par-son-index`) |
| 5 | The release build succeeds (bundle, binary, package) | `pnpm build` ; image : `docker build -t erp-audiovisuel:fondation .` | exit 0 · exit 0 |
| 6 | The product starts in its target environment (server, browser, simulator, CLI) | `pnpm test:e2e` ; conteneur : `docker run -p 8099:8080 erp-audiovisuel:fondation` | exit 0 · 1 passed (Chromium : titre « ERP Audiovisuel », `lang="fr"`) ; conteneur : `GET /` → HTTP 200 |
| 7 | Secrets are ignored by version control; an example environment file documents every variable | `git check-ignore -v .env.local` | yes — `.env.local` ignoré, `.env.example` suivi (`DATABASE_URL`, `DATABASE_URL_TEST`) |
| 8 | "Project commands" in AGENTS.local.md match the repository — none invented | — | yes — `Test`, `Test focused`, `Typecheck`, `E2E`, `Build` sont des scripts de `package.json` ; `Deploy`, `Smoke test`, `Rollback` restent `—` (point ouvert, `docs/deployment.md`) |
| 9 | "Project conventions" in AGENTS.local.md describe the real code, as rules | — | yes |
| 10 | "Project profile" in AGENTS.local.md is filled — product type, target environment, UI check, E2E tool | — | yes — web app · browser · browser via playwright (chromium) · playwright |
| 11 | Every structural choice has an ADR in docs/decisions/ | — | 001 authentification · 002 autorisation · 003 base de données, ORM, migrations · 004 envoi d'e-mails · 005 stack Next.js/TypeScript · 006 sessions et jetons écrits par nous · 007 outils de qualité et de tests · 008 structure en modules · 009 hébergement Scaleway |
| 12 | docs/deployment.md defines production, the trigger, the smoke test and the rollback | — | open points — environnements Scaleway à créer, enchaînement de déploiement, commande de rollback, smoke test sous forme de commande |
| 13 | Zone rules posed in .claude/rules/ (Step 6): each derived from the code with an existing anchor, indexed under "Zone rules" with the same paths, consistent with "Project conventions" | `./install.sh --check` | 3 zones posées et indexées : core, ecrans, tests. `modules/` et `adapters/` n'ont pas de règle (aucun code pour l'instant). **`install.sh` est introuvable dans le dépôt : check non exécuté** |

## Red items

- **Item 13, `./install.sh --check` non exécuté** : le script de la méthode n'est ni dans le
  dépôt ni sur le disque. Conséquence : `AGENTS.md` n'a pas encore reçu les nouvelles
  conventions ni l'index des zones. À faire : relancer `install.sh` depuis la copie de la
  méthode zero-to-prod. Ce n'est pas bloquant pour le code : les règles de zone sont
  chargées par Claude Code depuis `.claude/rules/`.
- **Item 12, déploiement** : pas un échec, des points ouverts. `/ztp-ship` s'arrêtera
  après la fusion tant qu'ils restent ouverts.

Foundation status: verified with accepted red items
