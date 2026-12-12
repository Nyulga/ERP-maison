# Foundation — ERP maison

> Written by /ztp-architect. Every item is run, not read: the command, its exit code, and the
> date. An item that does not apply says `n/a` and why. On a new project, every applicable
> item is green before the phase ends.

Rafraîchi le 2026-12-12 (chore rendu-jalon04) : chaque item relancé, sous Windows 11, avec
Node 24.21.0, pnpm 12.21.0, Docker 29.9.3 et gitleaks 8.30.1. Les items 1, 2, 5 et 6 viennent
d'un **clone neuf** de la branche `chore/rendu-jalon04` (commit `21ef459`), sans `.env.local`,
le `README.md` suivi dans l'ordre ; la base est un PostgreSQL 17 jetable démarré avec le
script d'initialisation du dépôt (`docker/postgres-init/`), sur le port 5433 parce que le 5432
du poste servait déjà. Première vérification : 2026-12-11 (Node 26.13.1).

| # | Check | Command | Result |
|---|---|---|---|
| 1 | Dependencies install and the project configures from a clean checkout | `git clone …` puis `pnpm install --frozen-lockfile` | exit 0 · exit 0 (43 s) |
| 2 | The example test runs and passes | `pnpm test` (après `pnpm exec tsx scripts/reinitialiser-base-test.ts`) | exit 0 · 15 fichiers, **34 tests** verts (17 unitaires, 17 d'intégration sur `erp_test`) ; `scripts/verifier-migrations.ts` : exit 0, 3 migrations rejouées depuis zéro ; `scripts/chercher-tests-instables.ts` : exit 0, Vitest 5 fois et 3 passages E2E verts |
| 3 | The type check passes — the compile step in a compiled language | `pnpm typecheck` | exit 0 |
| 4 | The linter passes | `pnpm verifier` (Biome, dependency-cruiser, jscpd, contrôle des désactivations) | exit 0 · duplication 0,39 %, aucune désactivation, aucun nom interdit |
| 5 | The release build succeeds (bundle, binary, package) | `pnpm build` **sans aucune variable `DATABASE_URL*`** ; image : `docker build -t erp-audiovisuel .` | exit 0 · exit 0 — la connexion à la base s'ouvre à la première requête (`src/assemblage/base.ts`), plus à l'import |
| 6 | The product starts in its target environment (server, browser, simulator, CLI) | `pnpm dev` puis `GET /connexion` ; E2E : `pnpm test:e2e` sur `erp_e2e` (`PORT=3100`) ; conteneur : `docker run -d -p 8080:8080 -e DATABASE_URL=… erp-audiovisuel` puis `curl -I http://localhost:8080/` | `GET /connexion` → 200, `GET /` → 307 vers `/connexion` · E2E exit 0, 4 passés (installation + 3 parcours, Chromium) · conteneur : `HTTP/1.1 307`, `location: /connexion` |
| 7 | Secrets are ignored by version control; an example environment file documents every variable | `git ls-files` ; `.gitignore` | yes — seul `.env.example` est suivi ; `.gitignore` : `.env*` (ligne 37) puis `!.env.example` (ligne 45) ; `.env.example` documente les 8 variables (`DATABASE_URL`, `_TEST`, `_E2E`, `_DEMO`, quatre `INSTALLATION_*`), expliquées dans `README.md` ; le hook `pre-commit` refuse un `.env*` indexé, et gitleaks tourne à chaque commit |
| 8 | "Project commands" in AGENTS.local.md match the repository — none invented | — | yes — `Test`, `Test focused`, `Test unit`, `Test integration`, `Test reset`, `Test migrations`, `Test flaky`, `Typecheck`, `E2E`, `Build` sont des scripts de `package.json` ou de `scripts/`, tous lancés pour les items 2 à 6 ; `Deploy`, `Smoke test`, `Rollback` restent `—` (point ouvert, `docs/deployment.md`) |
| 9 | "Project conventions" in AGENTS.local.md describe the real code, as rules | — | yes |
| 10 | "Project profile" in AGENTS.local.md is filled — product type, target environment, UI check, E2E tool | — | yes — web app · browser · browser via playwright (chromium) · playwright |
| 11 | Every structural choice has an ADR in docs/decisions/ | `ls docs/decisions` | yes — **ADR 001 à 026** (26 fichiers), dont 024 (style : Tailwind, shadcn/ui), 025 (direction visuelle C « Couleur franche », bleu électrique et ambre) et 026 (landing : le produit d'abord) ; une dépendance ajoutée exige désormais son ADR (règle `principes`) |
| 12 | docs/deployment.md defines production, the trigger, the smoke test and the rollback | — | open points, **reportés par décision du PO (2026-12-12)** : développement et validation en local ; image Docker de production construite et testée (`docker run` → `307` vers `/connexion`) ; environnements Scaleway, déploiement automatisé, rollback et smoke test en commande viendront plus tard |
| 13 | Zone rules posed in .claude/rules/ (Step 6): each derived from the code with an existing anchor, indexed under "Zone rules" with the same paths, consistent with "Project conventions" | `bash ~/tools/zero-to-prod/install.sh --check` ; commandes « Comment vérifier » des rules d'interface | exit 0 · 28 rules en 6 couches, indexées dans `.claude/rules/RULES-INDEX.md` · les commandes de `design-system`, `layout-gabarits` et `implementation-ui` ne trouvent plus rien (bouton de déconnexion de l'accueil passé en `<Button>`, exception écrite pour `[...introuvable]`) · `--check` signale 64 fichiers de la méthode modifiés localement (`.claude/`, `.codex/`), à remonter dans les sources de zero-to-prod avant la prochaine installation |

## Red items

- **Item 12, déploiement** : pas un échec, des points ouverts, reportés volontairement par le
  PO (2026-12-12) : le produit se développe et se valide en local, l'image Docker de
  production est construite et testée. `/ztp-ship` s'arrêtera après la fusion tant qu'ils
  restent ouverts.

Foundation status: verified with accepted red items (item 12 : déploiement, points ouverts)
