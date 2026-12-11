---
validated: yes
track: chore
---
# Plan — Chore garde-fous-agent

Branch: `chore/garde-fous-agent`

## Goal
Couches 2 (permissions de l'agent), 3 (hooks de l'agent), 3 bis (commandes dangereuses),
1 bis (un service n'importe pas la base) et correctifs des trous de la couche 1 trouvés
par le testeur indépendant — adaptés au projet et durcis.

## Done when
**Correctifs couche 1** (avant toute protection) :
1. `.husky/pre-commit` refuse s'il existe des modifications **non indexées** sur des
   fichiers suivis (ce qui est vérifié = ce qui est commité).
2. `.husky/pre-push` refuse si la copie de travail n'est pas propre, puis lance
   `pnpm verifier`, `pnpm typecheck`, `pnpm build`, `pnpm test`.
3. dependency-cruiser : `src/app/` n'importe ni `src/assemblage/base.ts`, ni `pg`, ni
   `drizzle-orm` ; `scripts/verifier-desactivations.mjs` refuse `process.env` dans `src/`
   hors de `src/core/env.ts`.
4. Le script refuse `.skipIf(`, `.runIf(`, `.todo(`, `.fails(` dans les tests.
5. Le script couvre aussi les fichiers de configuration à la racine et `.mts`/`.cts` ;
   il ignore un fichier indexé absent du disque (plus d'ENOENT) ; Biome `noTsIgnore` en
   erreur ; `tsconfig.json` inclut `**/*.cts`.
6. `commitlint.config.mjs` : `defaultIgnores: false` (« fixup! wip », « Merge … » refusés).
7. Noms interdits : `util(s)`, `helper(s)`, `common`, `misc`, `shared`, au singulier, au
   pluriel, en préfixe ou suffixe (`utils-dates/`, `date-helpers.ts`) — pas `lib`.

**1 bis** : règle `service-sans-infrastructure` : un `*.service.ts` n'importe ni
`drizzle-orm`, ni `pg`, ni `src/core/db/`, ni `src/adapters/`, ni `src/assemblage/`.

**Couche 2**, `.claude/settings.json` (les 10 règles de la couche 1 conservées) :
- `allow` : `Bash(pnpm verifier *)`, `typecheck`, `test`, `build`, `boundaries`, `lint`,
  `vitest run`, `test:e2e` (la forme « espace + * » couvre la commande nue, doc vérifiée).
- `deny` : `Read(**/.env)`, `Read(**/.env.*)`, `Read(!**/.env.example)` (dans cet ordre),
  `Edit(**/.env)`, `Edit(**/.env.*)`, `Edit(drizzle/**)`, `Bash(rm -rf *)`,
  `Bash(git push origin main)`, `Bash(git push origin main *)`, `Bash(git push --force *)`,
  `Bash(git push -f *)`. Si `!**/.env.example` n'est pas accepté, le noter : le hook couvre.

**Couche 3**, `.claude/hooks/proteger-fichiers.mjs` (Node), PreToolUse,
`"shell": "bash"`, `node "${CLAUDE_PROJECT_DIR}/.claude/hooks/proteger-fichiers.mjs"` ;
code 2 + message commençant par `Blocked:`. Chemins normalisés (`\` → `/`), comparés au
**nom de fichier** ou au dossier, jamais en sous-chaîne.
- Écriture (`Edit|Write|NotebookEdit`) refusée sur : `.env*` (sauf `.env.example`),
  `pnpm-lock.yaml`, `.git/`, `.husky/`, `drizzle/`, `.claude/settings.json`,
  `.claude/hooks/`, `biome.json`, `.dependency-cruiser.cjs`, `.jscpd.json`,
  `commitlint.config.mjs`, `tsconfig.json`, `scripts/verifier-desactivations.mjs`.
- Lecture (`Read|Grep|Glob`) refusée sur `.env*` (sauf `.env.example`).

**Couche 3 bis**, même script sur `Bash|PowerShell` : `Blocked:` pour `rm -rf`/`-fr`/
`-r -f`, `Remove-Item -Recurse` et `rmdir /s` hors de `.worktrees/`, push forcé (`-f`,
`--force`, `--force-with-lease`), push vers `main` (dont `HEAD:main`, `refs/heads/main`),
`--no-verify`, `HUSKY=0`, `core.hooksPath`, `git -C … commit|push` avec ces options,
`drizzle-kit push`, `git reset --hard`, toute commande qui cite `.env*` — **sauf**
`cp .env.local .worktrees/<id>/` et `.env.example`.

**PostToolUse** `.claude/hooks/formater.mjs` sur `Edit|Write` : `pnpm exec biome check
--write <fichier>` pour un fichier que Biome gère ; s'il reste une erreur, la renvoie à
l'agent (`decision: "block"` + raison).

**Preuves, une fois** (journal `.ztp/evidence/garde-fous-agent/`) :
- les 7 correctifs couche 1 rejoués sur les essais du testeur (14e, 14f, 14g, 14h, 14i,
  14j, 14k, 14l) → tous refusés ;
- ≥ 30 cas JSON envoyés aux hooks : chaque refus ci-dessus, et ces cas **acceptés** :
  écrire `src/core/env.ts`, lire et écrire `.env.example`, `cp .env.local .worktrees/x/`,
  `git push origin dev`, `pnpm test`, `git worktree remove .worktrees/x` ;
- un `x.service.ts` qui importe `drizzle-orm` → `pnpm boundaries` refuse ;
- formateur : un fichier mal indenté revient formaté ; une fonction de 70 lignes renvoie
  l'erreur.

**Docs** : ADR 012 (couches 1 durcie, 2, 3, 3 bis ; limites : une règle `deny` compare du
texte, un script Node qui ouvre `.env` n'est vu que par le hook, migrations personnalisées
écrites par le PO) ; ADR 011 : statut « partiellement remplacé par 012 » ; renvois dans
`docs/choix.md`, `docs/architecture.md` ; `AGENTS.local.md` ; `install.sh` relancé.

## Files
`.husky/pre-commit`, `.husky/pre-push`, `.dependency-cruiser.cjs`, `biome.json`,
`commitlint.config.mjs`, `tsconfig.json`, `scripts/verifier-desactivations.mjs`,
`.claude/settings.json`, `.claude/hooks/proteger-fichiers.mjs`, `.claude/hooks/formater.mjs`,
`docs/decisions/011-hooks-git-husky.md` (ligne de statut seulement),
`docs/decisions/012-garde-fous-agent.md`, `docs/choix.md`, `docs/architecture.md`,
`.claude/rules/principes.md`, `.claude/rules/ecrans.md`, `AGENTS.local.md`, `AGENTS.md`,
`docs/plans/garde-fous-agent.md`.

## Escalation check
Code produit : non · migration : non · autorisation du produit : non · contrat d'API : non ·
règle métier : non · dépendance d'exécution : non.

## Verification
Les preuves ci-dessus, une fois ; `pnpm verifier` → 0 ; `install.sh --check` → 0 ; le
commit passe par les hooks Husky durcis. Le test en vraie session est fait après fusion.

## Tasks (ordered)
1. [x] Correctifs couche 1 (1 à 7) et leurs preuves.
2. [x] Règle 1 bis et sa preuve.
3. [x] `proteger-fichiers.mjs` et ses preuves ; `formater.mjs` et ses preuves.
4. [x] `.claude/settings.json` (permissions + hooks).
5. [x] ADR 012, statut ADR 011, renvois, règles, `AGENTS.local.md`, `install.sh` ; commit.
