# ADR 012 — Garde-fous de l'agent : couche 1 durcie, permissions, hooks Claude Code

- Status: accepted — partiellement remplacé par 013 (couches 2 et 3 bis durcies, règle `rm -rf` retirée des permissions)
- Date: 2026-12-11
- Scope: framing (chore garde-fous-agent)

## Context

La couche 1 (hooks git Husky, ADR 011) a été éprouvée par un testeur indépendant dans un
clone jetable. Il a fait passer : une page qui importe `src/assemblage/base.ts` et lance du
SQL, une page qui crée son propre pool `pg` et lit `process.env`, une erreur indexée puis
effacée de la copie de travail (les contrôles lisaient la copie, pas l'index), le push de
ce commit, les messages « fixup! wip » et « Merge branch n'importe quoi », `it.skipIf`,
`it.runIf`, `it.todo`, `it.fails`, un `@ts-ignore` dans `vitest.config.ts`, un
`@ts-nocheck` dans un `.mts`, un `@ts-expect-error` dans un `.cts` (hors `tsconfig.json`),
et des noms `helper.ts`, `util.ts`, `shared.ts`, `utils-dates/`. Le script de
désactivations plantait (ENOENT) sur un fichier suivi supprimé du disque.

Les hooks git ne voient que les commits. Un agent peut aussi lire `.env.local`, modifier
les fichiers qui portent les contrôles, ou lancer `git push --force`, `rm -rf`,
`drizzle-kit push`. Ce sont les couches 2 (permissions) et 3 (hooks de l'agent).

## Decision

1. **Couche 1 durcie** (complète l'ADR 011) :
   - `pre-commit` refuse toute modification non indexée d'un fichier suivi : ce qui est
     vérifié est ce qui est commité ;
   - `pre-push` refuse une copie de travail qui n'est pas propre, puis lance
     `pnpm verifier`, `pnpm typecheck`, `pnpm build`, `pnpm test` ;
   - dependency-cruiser, `ecrans-sans-connexion` : `src/app/` n'importe ni
     `src/assemblage/base.ts`, ni `pg`, ni `drizzle-orm` ;
   - `scripts/verifier-desactivations.mjs` couvre aussi les fichiers à la racine et les
     `.mts`/`.cts`, ignore un fichier absent du disque, refuse `.skipIf(`, `.runIf(`,
     `.todo(`, `.fails(` dans un test, `process.env` (et l'import de `process`) dans
     `src/` hors de `src/core/env.ts`, et les mots `util(s)`, `helper(s)`, `common`,
     `misc`, `shared` dans un nom, seuls, en préfixe ou en suffixe (`lib` reste admis) ;
   - Biome `noTsIgnore` en erreur ; `tsconfig.json` inclut `**/*.cts` ;
   - commitlint `defaultIgnores: false`.
2. **Couche 1 bis**, règle `service-sans-infrastructure` : un `*.service.ts` n'importe ni
   `drizzle-orm`, ni `pg`, ni `src/core/db/`, ni `src/adapters/`, ni `src/assemblage/`.
3. **Couche 2**, `.claude/settings.json` (versionné, hérité par les sous-agents) :
   - `allow` : `pnpm verifier`, `typecheck`, `test`, `build`, `boundaries`, `lint`,
     `vitest run`, `test:e2e` ;
   - `deny` : les dix règles de l'ADR 011, lecture et écriture de `**/.env` et
     `**/.env.*` sauf `.env.example`, écriture dans `drizzle/**`, `rm -rf`, `git push`
     vers `main` et forcé.
4. **Couche 3**, `.claude/hooks/proteger-fichiers.mjs` (PreToolUse, code 2 et
   « Blocked: ») : refuse l'écriture dans `.env*` (sauf `.env.example`),
   `pnpm-lock.yaml`, `.git/`, `.husky/`, `drizzle/`, `.claude/settings.json`,
   `.claude/hooks/`, `biome.json`, `.dependency-cruiser.cjs`, `.jscpd.json`,
   `commitlint.config.mjs`, `tsconfig.json`, `scripts/verifier-desactivations.mjs`, et la
   lecture de `.env*`. Les chemins sont comparés par nom de fichier ou de dossier, ce qui
   couvre aussi les worktrees.
5. **Couche 3 bis**, même script sur `Bash` et `PowerShell` : refuse `rm -rf` (et
   variantes), `Remove-Item -Recurse`, `rmdir /s` hors de `.worktrees/`, le push forcé
   (`-f`, `--force`, `--force-with-lease`, `+ref`, `--mirror`), le push vers `main`
   (`main`, `HEAD:main`, `refs/heads/main`), `--no-verify`, `git commit -n`, `HUSKY=0`,
   `core.hooksPath`, `git -C … commit|push` avec ces options, `drizzle-kit push`,
   `git reset --hard`, et toute commande qui cite un `.env*`, sauf `.env.example` et
   `cp .env.local .worktrees/<id>/`.
6. **Formatage**, `.claude/hooks/formater.mjs` (PostToolUse sur `Edit|Write`) :
   `pnpm exec biome check --write <fichier>` ; une erreur restante revient à l'agent
   (`decision: "block"`).

## Considered options

- **Permissions seules** — écarté : une règle `deny` compare du texte (`git -C . push`
  échappe à `Bash(git push *)`), et ne connaît pas les dossiers d'un worktree.
- **Hook seul** — écarté : la règle `deny` est évaluée avant tout hook et ne peut pas être
  levée par lui ; les deux couches se recouvrent volontairement.
- **Hook en shell (bash)** — écarté : découper une commande et normaliser des chemins
  Windows est plus sûr en Node, déjà requis par le projet.
- **Lancer les tests en pre-commit** — toujours écarté (ADR 011) : le commit des tests
  d'acceptation est rouge exprès.
- **Interdire `lib`** — écarté : le PO le garde admis.

## Consequences

Plus simple :
- chaque essai du testeur (14e à 14l) est refusé ; un agent ne lit plus les secrets et ne
  touche plus aux fichiers qui portent les contrôles ;
- un fichier mal formaté est corrigé dès l'écriture, une erreur Biome revient aussitôt.

Plus difficile :
- un commit partiel (`git add -p`) est refusé tant que le reste n'est pas indexé ;
- modifier une configuration protégée (`biome.json`, `tsconfig.json`…) est un geste du
  PO, hors de l'agent ;
- les migrations personnalisées (`drizzle/`) sont écrites par le PO ; l'agent lance
  `pnpm db:generate`.

Limites connues :
- une règle `deny` compare du texte : une variante non prévue lui échappe, le hook la
  rattrape en partie ;
- le hook lit le texte de la commande : un script Node qui ouvre `.env.local` sans le
  citer n'est vu ni par la permission ni par le hook ;
- `pre-push` vérifie la copie de travail : pousser une autre branche que celle qui est
  extraite n'est pas vérifié par lui ;
- un hook de Claude Code ne protège que les sessions de Claude Code.
