# ERP Audiovisuel — settings and conventions

**This file is yours. `install.sh` never overwrites it, and `/ztp-setup` is its only creator.**
`AGENTS.md` belongs to the method and is rebuilt on every update — write nothing there.

Every value below is read by the pipeline commands. One setting per line, `Name: value`, nothing
else on the line: a command reads the value as everything after the colon, trimmed. Change any of
them at any time.

**After changing anything here, rerun `install.sh`** — it reassembles `AGENTS.md` from the method's
rules plus this file, and `AGENTS.md` is what an agent loads automatically. Settings are also read
straight from here, so those take effect immediately; the conventions at the bottom only reach an
agent through `AGENTS.md`, and stay stale until you reinstall.

## Pipeline settings

```
Merge mode:        local
Target branch:     dev
Plan validation:   human
Ship confirmation: automatic
Story track:       auto
Flow threshold:    2
Design source:     internal
Design skill:      impeccable
Design tool:       —
Design validation: human
Test budget:       25
Test validation:   agent
Fix level:         major
Critical fix loops: 2
Major fix loops:   1
Verification mode: record
Full suite:        execute-end
E2E stage:         ship
E2E scope:         story
E2E smoke:         —
E2E targets:       chromium
Build stage:       ship-if-route
Issue tracker:     github
Worktree root:     .worktrees/
Sandbox port base: 3000
Sandbox vars:      —
Sandbox schema:    —
Sandbox reset:     pnpm exec tsx scripts/reinitialiser-base-e2e.ts
Intent source:     repo
Intent read:       —
Intent write:      —
Ops days:          7
Ops window:        —
Ops rollback threshold: —
Protected paths:   []
Production commands: []
Merge commands:    []
Merge resolve:     —
Eval model:        —
Eval config paths: []
Eval timeout:      600
CI review:         no
CI evals:          no
```

| Setting | Accepted values |
| --- | --- |
| Merge mode | `local` (squash-merged locally, no review platform) · `pr` (a pull request against the target branch) |
| Plan validation | `human` (a checkpoint blocks until you validate) · `autonomous` (the agent validates its own plan) |
| Ship confirmation | `human` (asked before any merge) · `automatic` |
| Design source | `internal` (the agent draws, using `Design skill`) · `external` (a brief goes to `Design tool`). Still `—` on a product with a user interface → `/ztp-design-system` sets it from the tool chosen there |
| Design validation | who approves a story's design before it is planned: `human` (a checkpoint blocks until you validate) · `agent` (the agent checks it against the story's criteria and the design system, and validates it itself) |
| Story track | `auto` (the story's complexity picks the lane) · `full` (always the six-phase pipeline) · `flow` (always `/ztp-flow`) |
| Flow threshold | complexity at or below which `auto` picks `/ztp-flow` |
| Test budget | tests per story, the only budget — a plan cannot raise it; a story that needs more stops |
| Test validation | who reviews the acceptance tests before any code: `agent` (the reviewer, fresh context) · `human` (a checkpoint blocks) |
| Fix level | `critical` (only blocking reviews trigger correction) · `major` (also correct majors); absent → `critical` |
| Critical fix loops | non-negative integer, maximum correction/review attempts triggered by a critical or blocked review per story; absent → `2`. `0` stops at the first blocking review |
| Major fix loops | non-negative integer, maximum correction/review attempts triggered by majors per story with `Fix level: major`; absent → `1`. `0` leaves majors in the report and proceeds to Ship |
| Verification mode | `record` (the implementer records what it ran; the reviewer checks the record instead of re-running) · `rerun` (the reviewer runs everything itself) |
| Full suite | when the whole unit suite runs: `execute-end` · `ship` · `both` |
| E2E stage | when the end-to-end suite runs: `execute-end` · `ship` · `ci` · `—` |
| E2E scope | what the ship's single run covers: `story` (the spec files the story's diff adds or changes, plus `E2E smoke`; an older `nominal` reads as `story`) · `full` (the whole suite — normally CI's job) |
| E2E smoke | the few spec files every ship also runs, comma-separated — sign-in and the core loop, nothing more. `—` means none |
| E2E targets | where the end-to-end suite runs during the story cycle — browsers (e.g. `chromium`), devices or simulators, platforms; `—` means the project's own default. Ship always runs them all |
| Sandbox port base | a story's port or instance number is this plus its story number (`s04` → 3004) — see the `story-sandbox` skill. `—` when the product listens on nothing |
| Sandbox vars | the configuration values that must point at the story's own resources (a web app's own URLs, a mobile app's API base URL…), comma-separated |
| Sandbox schema | paths whose change means a schema or storage-format change, so the story gets its own data, comma-separated |
| Sandbox reset | the command that resets and seeds the local data |
| Build stage | when the release build runs: `ship-if-route` (only when a route, a manifest or the packaging configuration moved) · `ship` · `review` · `ci` · `—`. In a compiled language the test command already compiles; this setting governs the release build (optimized binary, package, bundle) |
| Intent source | `repo` (`docs/intents/`) or `tracker` (canonical external record, local pointer); applies only to new changes on an existing product |
| Intent read / Intent write | exact commands for the chosen tracker; environment: `ZTP_INTENT_REF`, `ZTP_INTENT_FILE`. `—` disables that access |
| Ops days | positive number of days for a periodic report; a caller may supply N explicitly |
| Ops window | positive number of minutes after deployment to observe; `—` means undecided |
| Ops rollback threshold | explicit metric, comparator, value, unit and window; `—` means the rollback assessment is unavailable |
| Protected paths | JSON array of repo-relative glob patterns; a trailing `/` protects its subtree. `[]` explicitly protects none |
| Production commands | JSON array of regular expressions for commands that must be blocked under Claude Code; `[]` declares none |
| Merge commands | JSON array of regular expressions for merge commands. Capture the target as `(?P<branch>...)` or declare `Merge resolve`; an unresolved target blocks |
| Merge resolve | exact read-only command returning the target `feature/<id>` or `chore/<id>`; receives `ZTP_GUARD_COMMAND`. `—` requires a branch capture |
| Eval model | exact model chosen by the declared headless runner; `—` disables evals |
| Eval config paths | JSON array of existing repo-relative current rules/skills/hooks to overlay on each pinned task base; must be nonempty to run |
| Eval timeout | positive maximum seconds for each headless/check command |
| CI review / CI evals | `yes` or `no`; optional jobs disabled by default |

## Project profile

Settled once by `/ztp-architect`, read by every agent. What is written here is never asked
again, and a tool it does not name is never proposed — no browser test on a product that has
no browser.

```
Product type:       web app
Target environment: browser
UI check:           browser via playwright (chromium)
E2E tool:           playwright
```

| Setting | What it says |
| --- | --- |
| Product type | from the PRD: `web app` · `mobile app` · `desktop app` · `api` · `cli` · `library` · `internal tool` · `system` · … |
| Target environment | where the product runs and is checked: `browser` · `ios simulator` · `android emulator` · `desktop` · `terminal` · `server` · `device` · … |
| UI check | how a screen is opened and looked at, e.g. `browser via <tool>`, `ios simulator + screenshot`. `—`: the product has no user interface — no screen is opened, no mockup is drawn |
| E2E tool | the end-to-end tool the `E2E` command runs, e.g. `playwright`, `detox`, `maestro`, `ctest`, `pytest`. `—`: none |

## Project commands

```
Package manager:   pnpm
Test:              pnpm test
Test focused:      pnpm vitest run {files}
Test unit:         pnpm exec vitest run --exclude "**/*.int.test.ts"
Test integration:  pnpm exec vitest run .int.test.ts
Test reset:        pnpm exec tsx scripts/reinitialiser-base-test.ts
Test migrations:   pnpm exec tsx scripts/verifier-migrations.ts
Test flaky:        pnpm exec tsx scripts/chercher-tests-instables.ts
Typecheck:         pnpm typecheck
E2E:               pnpm test:e2e
Build:             pnpm build
Deploy:            —
Smoke test:        —
Rollback:          —
Deployment logs:   —
Error tracking:    —
Performance signals: —
Usage signals:     —
Secret scan:       —
Review history:    —
Eval runner:       —
Eval check:        —
CI review runner:  —
```

A command left at `—` is one the agents cannot run: they say so rather than guess one.
`Test focused` runs only the given test files: `{files}` is replaced by their paths
(e.g. `pnpm vitest run {files}`). Left at `—`, the agents run `Test` followed by the paths.
`Deploy`, `Smoke test` and `Rollback` are filled by `/ztp-architect` when they are commands; a
manual step stays `—` here and is described in `docs/deployment.md`.

Observability is optional: `/ztp-setup` offers deployment logs and error tracking without
requiring them. `/ztp-ops` supplies its UTC windows/release as `ZTP_OPS_*` environment values
(see the command); the declared wrappers must support them or return filterable evidence.
With `--hooks`, `Secret scan` is required to commit: it must scan the exported staged blobs
at `ZTP_SCAN_DIR` and exit nonzero on a secret or an error. The hook runs it from the repo
root and never prints scanner output. `—` blocks commits rather than skipping the scan.
Guard arrays are declarations, not guessed defaults; review them before enabling hooks.

Headless contracts and CI activation are documented in DOC.md. `Eval runner` receives
`ZTP_EVAL_TASK`, `ZTP_EVAL_RESULT`, `ZTP_EVAL_MODEL`; `Eval check` also receives
`ZTP_EVAL_WORKTREE` and `ZTP_EVAL_ACCEPTED`. Both run with the replay as cwd. The checker
command/script must be trusted and outside the replay; use `ZTP_EVAL_SOURCE` to locate it.

## Project conventions

### Langue du produit

- **L'interface, la documentation produit et les messages d'erreur sont en français.**
  C'est une règle produit, pas une préférence de conversation : une TPE du bâtiment lit
  des devis en français.

### Workflow git

- Les stories atterrissent sur `dev` (`Merge mode: local`, `Target branch: dev`).
- **`main` ne s'atteint que par pull request**, jamais par un push direct.

### Structure, stack, patterns, nommage

Stack : TypeScript, Next.js 16 (App Router), Drizzle + PostgreSQL, Zod, Vitest,
Playwright, Biome, dependency-cruiser, jscpd. Décisions : `docs/decisions/` (ADR 001 à 018),
synthèse : `docs/architecture.md`.

- **Structure** (ADR 008) : `src/app/` = écrans ; `src/modules/<domaine>/` = métier ;
  `src/core/` = couche commune ; `src/adapters/` = e-mail et paiement ;
  `src/assemblage/` = création et assemblage des dépendances (ADR 010). Domaines :
  `equipe`, `clients-chantiers`, `catalogue-stock`, `ouvrages`, `devis`, `paiement`.
- **Un module** = `index.ts` (seule porte d'entrée) + `<domaine>.service.ts` (règles
  métier) + `<domaine>.repository.ts` (accès Drizzle) + `<domaine>.schema.ts` (tables).
  Un module n'importe un autre que par son `index.ts` et n'écrit que dans ses tables.
- **Nouvelle table** : dans `<domaine>.schema.ts`, réexportée par `src/assemblage/schema.ts`
  (lu par `drizzle.config.ts` ; `src/core/` n'importe aucun module) ;
  toute table de données d'entreprise porte l'entreprise.
- **Migrations** : `pnpm db:generate`, fichier SQL relu, commit séparé ; `pnpm db:migrate`
  pour l'appliquer. Jamais `drizzle-kit push`.
- **Nommage** : le vocabulaire métier en français (`lireEnvironnement`, `devis`,
  `chantier`) ; fichiers en minuscules avec tirets ; les termes du framework restent en
  anglais (`page.tsx`, `route.ts`).
- **Erreurs** : saisie validée par Zod côté serveur, message en français par champ ; une
  règle métier refusée renvoie une erreur métier, jamais une exception non gérée à l'écran.
- **Secrets** : uniquement dans `.env.local` ; toute nouvelle variable est ajoutée à
  `.env.example` (sans valeur réelle) et lue par `src/core/env.ts`.
- **Avant le commit** : les hooks Husky (ADR 011, 012, 013) l'imposent — refus sur `main`,
  d'une modification non indexée d'un fichier suivi, d'un `.env*` indexé (sauf
  `.env.example`), de `package.json` sans `pnpm-lock.yaml` ; puis `pnpm verifier` (Biome,
  frontières, duplication, désactivations, tests sautés, `process` ou `.env` hors de
  `src/core/env.ts`, noms interdits, exception de gitleaks, configurations concurrentes),
  `pnpm typecheck` et `gitleaks` (obligatoire sur le poste), filtre `.env*` sans casse. Le message passe commitlint, sans exception
  (« fixup! », « Merge … » refusés ; types `feat`, `fix`, `test`, `chore`, `docs`,
  `refactor`, `revert`).
  Avant le push : copie de travail propre, puis `pnpm verifier`, `pnpm typecheck`,
  `pnpm build` et `pnpm test` (les tests d'intégration exigent `docker compose up -d`).
  Jamais `--no-verify`.
- **Garde-fous de l'agent** (ADR 012, 013, 014) : `.claude/settings.json` et les hooks
  `.claude/hooks/` refusent la lecture et l'écriture des `.env*` (sauf `.env.example`),
  l'écriture des fichiers de contrôle (`biome.json*`, `tsconfig*.json`, `package.json`,
  les `*.config.*`, `.dependency-cruiser.*`, `.gitleaks.toml`, `.gitleaksignore`,
  `.npmrc`, `pnpm-workspace.yaml`, `.gitignore`, `.github/`, `.husky/`, `drizzle/`,
  `pnpm-lock.yaml`, `CLAUDE.md`, `AGENTS.md`, `.claude/settings*`, `hooks/`, `agents/`,
  `commands/`, `skills/`…), y compris par une commande (`>`, `sed -i`, `rm`, `mv`,
  `cp`…) ; un chemin est lu `..` résolu et sans `::$DATA`. Suppression récursive
  admise seulement sur `node_modules`, `.next`, `coverage`, `test-results`,
  `playwright-report`, `.ztp/evidence/<id>` et `.worktrees/<id>`, par toutes les voies
  (`rm -r`, `rmSync`, `rmtree`, `find -exec rm`, `xargs rm`, `| Remove-Item`, `rd /s`,
  `rimraf`) ; un dossier suivi se retire par `git rm -r`. Refusés aussi : `git clean`,
  `git checkout -f|.|-- <dossier ou fichier modifié>`, `git switch -f|--discard-changes`,
  `git restore` sans `--staged`, `git stash clear|drop`, `git branch -f dev|main`,
  `git update-ref`, `git push --delete dev|main` (et `:dev`), le push forcé, de toutes
  les branches ou vers `main`, `git reset --hard`, `drizzle-kit push`, `--no-verify`,
  `HUSKY=0`, `core.hooksPath` (sauf en lecture), `rg -u|--no-ignore`, et tout `git commit`
  ou `git push` dans un worktree sans `.husky/_`. Un Grep sur la racine est permis (il
  respecte `.gitignore`) ; le corps d'un `gh pr|issue` et le heredoc d'un
  `git commit -F -` ne sont pas analysés. `.claude/rules/` et ce fichier restent
  modifiables. Un refus commence par `Blocked:` : ne pas le contourner, le
  signaler. Biome formate chaque fichier écrit ; une erreur restante revient à corriger
  aussitôt. Ces garde-fous arrêtent l'erreur ; le mur est la CI et la protection de
  `main` sur GitHub (ADR 013).
- **Amorçage d'un worktree** (ADR 013, 014) : après `git worktree add .worktrees/<id> …`,
  `node scripts/preparer-worktree.mjs <id>` copie les `.env*` locaux (sauf
  `.env.example`) du dossier principal, sans en afficher le contenu, lance
  `pnpm install --frozen-lockfile` dans le worktree et vérifie que les hooks git y sont
  installés (`.husky/_`). Sans lui, aucun hook git ne tourne dans le worktree : le hook
  de l'agent y refuse commit et push. Jamais `cp .env…` : la permission le refuse.
- **Installation** (ADR 018) : `pnpm exec tsx scripts/installer.ts` crée l'entreprise,
  ses réglages par défaut et le chef d'entreprise à partir des variables `INSTALLATION_*`
  (environnement, puis `.env.local`, qui n'écrase jamais une variable posée) ; refusée si
  une entreprise existe. Base de l'e2e : `erp_e2e`, remise à zéro par `Sandbox reset`
  (`DATABASE_URL_E2E`, sinon `DATABASE_URL`) ; le script refuse toute autre base.
- **Base de démonstration** : `erp_demo`, pour regarder les écrans avec des données
  fournies (au moins trois pages de clients, cas difficiles compris). Remise à zéro et
  remplie par `pnpm exec tsx scripts/reinitialiser-base-demo.ts` (URL dans
  `DATABASE_URL_DEMO`, par exemple `postgres://erp:erp@localhost:5432/erp_demo` ; refuse
  toute autre base et tout serveur non local). L'appli lancée dessus :
  `DATABASE_URL=postgres://erp:erp@localhost:5432/erp_demo pnpm dev --port <port>` (Git
  Bash ; PowerShell : `$env:DATABASE_URL="postgres://erp:erp@localhost:5432/erp_demo";
  pnpm dev --port <port>`) — une variable posée l'emporte sur `.env.local`. Compte de démo
  et contenu : `.claude/rules/tests/donnees-de-test.md`.
- **Session** : toute page ou action qui lit une donnée d'entreprise appelle
  `exigerSession()` (`src/assemblage/session.ts`) ; un test qui importe du code serveur
  commence par `vi.mock("server-only", () => ({}))`.
- **Next.js** : la version installée fait foi ; lire le guide de `node_modules/next/dist/docs/`
  avant d'utiliser une API Next.js.
- **Commits** : `type(<story-id>): message` en français (`feat`, `fix`, `test`, `chore`,
  `docs`, `refactor`, `revert`), un commit par story, la migration à part.

### Zone rules

Rangées par couche ; `.claude/rules/RULES-INDEX.md` dit ce que couvre chaque règle, quand
la lire, et l'état de chaque piste du cours AG-99. Conventions de flux, validation,
erreurs, journal, cache et routes : ADR 015 ; sécurité, tests et qualité : ADR 016.

| Zone | Paths | Rule | Summary |
|---|---|---|---|
| principes | `**/src/**`, `**/e2e/**`, `**/scripts/**` | .claude/rules/00-general/principes.md | SOLID, limites chiffrées (`pnpm verifier`), anti-patterns, sobriété, nommage, commentaires en français |
| ecrans | `**/src/app/**` | .claude/rules/01-ecrans/ecrans.md | pages et actions minces, appellent l'`index.ts` d'un module, textes en français |
| flux-et-formulaires | `**/src/app/**` | .claude/rules/01-ecrans/flux-et-formulaires.md | lecture par la page serveur, écriture formulaire → action → service, routes HTTP MCP et paiement seulement, aucun cache, routes françaises au pluriel |
| formulaires-accessibles | `**/src/app/**` | .claude/rules/01-ecrans/formulaires-accessibles.md | label relié, erreur reliée (`aria-describedby`) et annoncée, clavier, champs obligatoires marqués |
| design-system | `**/src/app/**`, `**/src/components/**` | .claude/rules/01-ecrans/design-system.md | jetons seulement (aucune couleur ni taille en dur), gabarits → blocs → `ui/`, variante plutôt que copie, pièce manquante = écart demandé au PO, ajout documenté dans le même commit |
| layout-gabarits | `**/src/app/**`, `**/src/components/coque/**`, `**/src/components/gabarits/**` | .claude/rules/01-ecrans/layout-gabarits.md | page connectée sous `(app)` dans la coque, gabarit de son type, emplacements fixes, écart corrigé dans le gabarit, bureau et téléphone |
| implementation-ui | `**/src/app/**`, `**/src/components/**` | .claude/rules/01-ecrans/implementation-ui.md | composant `ui/` jamais recréé, Lucide seul, états des listes et des boutons, `ChampFormulaire`, vérifié en 390 px et en sombre |
| validation-et-erreurs | `**/src/modules/**` | .claude/rules/02-modules/validation-et-erreurs.md | Zod dans `<domaine>.validation.ts` appelé par le service, résultat `{ ok, valeur }` / `{ ok: false, erreur }` |
| montants-et-dates | `**/src/modules/**`, `**/src/core/**` | .claude/rules/02-modules/montants-et-dates.md | centimes entiers, une seule fonction d'arrondi, unités explicites, UTC stocké / Europe/Paris affiché, horloge injectée |
| base-et-performance | `**/src/modules/**`, `**/src/core/db/**` | .claude/rules/02-modules/base-et-performance.md | pas de N+1, listes paginées, index entreprise et clés étrangères, transaction, migration destructive en deux livraisons |
| core | `**/src/core/**` | .claude/rules/03-core/core.md | couche commune : n'importe aucun module ; seul `lireEnvironnement()` lit l'environnement |
| journal | `**/src/core/**` | .claude/rules/03-core/journal.md | journal maison `src/core/journal.ts`, JSON sur la console, rien de sensible, aucune dépendance |
| tests | `**/src/**/*.test.ts`, `**/e2e/**` | .claude/rules/tests/tests.md | `.test.ts`, `.int.test.ts` sur vraie base, `e2e/*.spec.ts`, nom `AC<n> — …` |
| tests-autorisation | `**/src/assemblage/session*.test.ts`, `**/src/modules/**/politique*.test.ts` | .claude/rules/tests/autorisation.md | session sans accès refusée, matrice des rôles écrite une fois (administration chef, aucun outil d'administration par le MCP) |
| tests-services | `**/src/modules/**/*.test.ts`, `**/src/core/**/*.test.ts` | .claude/rules/tests/services.md | service avec faux repository en mémoire, jamais de `vi.spyOn` interne ; calculs purs en tableau de cas ; un `*.int.test.ts` suit `donnees.md` |
| tests-donnees | `**/*.int.test.ts`, `**/src/core/db/test/**` | .claude/rules/tests/donnees.md | vraie base en transaction annulée, cas « autre entreprise → refusé ou vide » par requête, repository appelé directement, `<x>.repository.int.test.ts` |
| tests-adapters | `**/src/app/**/*.test.ts`, `**/src/adapters/**/*.test.ts` | .claude/rules/tests/adapters.md | logique conditionnelle sortie en fonction pure, conversions testées, un refus devenu 403 ou message vérifié une fois, authentification par route externe |
| tests-e2e | `**/e2e/**` | .claude/rules/tests/e2e.md | un scénario par story, effet observé, sélecteurs stables, commande complète après `Sandbox reset`, garde-fou de base jamais contourné |
| donnees-de-test | `**/src/**/*.test.ts`, `**/e2e/**` | .claude/rules/tests/donnees-de-test.md | fabriques par domaine, aucune donnée aléatoire, horloge injectée, données fictives |
| tests-securite | `**/*.int.test.ts`, `**/src/assemblage/session*.test.ts` | .claude/rules/tests/securite.md | ce qui est déjà prouvé (cloisonnement, sessions, verrou, saisie piégée), l'attaque rejouée au niveau de la défense, test `S<n> — …` neutralisé une fois |
| tests-migrations | `**/src/**/*.schema.ts`, `**/src/assemblage/schema.ts`, `**/scripts/verifier-migrations.ts` | .claude/rules/tests/migrations.md | `Test migrations` : toutes les migrations depuis zéro sur `erp_migrations` jetable, aucun schéma sans migration ; `drizzle-kit` sort en 0 sur erreur |
| tests-instables | `**/src/**/*.test.ts`, `**/e2e/**`, `**/scripts/chercher-tests-instables.ts` | .claude/rules/tests/instables.md | `Test flaky` : Vitest 5 fois, E2E 3 passages après `Sandbox reset` ; un test instable se répare ou devient une issue, jamais `retries` ni `.skip` |
| cloisonnement-et-roles | `**/src/modules/**`, `**/src/core/**`, `**/src/app/**` | .claude/rules/securite/cloisonnement-et-roles.md | entreprise de la session, jamais de la saisie ; rôle vérifié côté serveur (ADR 002) |
| entrees-et-sorties | `**/src/**` | .claude/rules/securite/entrees-et-sorties.md | Zod à chaque entrée, pas de SQL concaténé ni `dangerouslySetInnerHTML`, document client sans prix d'achat ni marge, erreurs sans détail interne |
| secrets-et-donnees-sensibles | `**/src/**` | .claude/rules/securite/secrets-et-donnees-sensibles.md | `server-only`, pas de secret en `NEXT_PUBLIC_*`, ni secret ni donnée client vers le navigateur ou le journal |
| sessions-et-jetons | `**/src/core/**`, `**/src/modules/equipe/**`, `**/src/assemblage/session.ts` | .claude/rules/securite/sessions-et-jetons.md | ADR 001, 006, 018 : argon2id, SHA-256, temps constant, cookie, session neuve, 5 échecs = verrou de 15 min |
| points-d-entree-externes | `**/src/app/**` | .claude/rules/securite/points-d-entree-externes.md | MCP et paiement : authentifier d'abord, idempotence, trace sans secret ; limité à `src/app/api/` |

<!-- Les deux blocs ci-dessous sont écrits par `next dev` dans AGENTS.md. Les garder ici
     les fait survivre à install.sh, et `next dev` ne modifie plus AGENTS.md. -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
