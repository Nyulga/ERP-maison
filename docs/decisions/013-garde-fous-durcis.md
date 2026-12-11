# ADR 013 — Garde-fous durcis : contre l'erreur en local, le mur en CI

- Status: accepted — remplace en partie l'ADR 012 (couches 2 et 3 bis) ; corrigé en partie par l'ADR 014 (Grep sur la racine permis, suppressions récursives, finitions)
- Date: 2026-12-11
- Scope: framing (chore garde-fous-durcis)

## Context

Un second testeur indépendant a éprouvé les garde-fous de l'ADR 012 dans un clone jetable.
Trous :
- `settings.local.json` modifiable (T1) ;
- un fichier protégé réécrit par Bash (`>`, `sed -i`, `rm`, `node -e writeFileSync`) (T2) ;
- `package.json`, les configurations Vitest, Next, Playwright et Drizzle, `.gitignore`,
  `.gitattributes`, `CLAUDE.md`, `AGENTS.md`, `.claude/agents|commands|skills` non
  protégés (T3) ;
- la casse ignorée (`.ENV.LOCAL`, `BIOME.JSON`) (T7) ;
- les variantes de texte : `.e""nv.local`, `.en?.local`, `*.local`, `--no-veri`,
  `--har`, `--force-w`, `export "HUSKY"=0`, `core.hooks\Path`, `GIT_CONFIG_KEY_0`,
  `drizzle-kit pu''sh` (T6) ;
- un Grep ou un Glob sur `*.local` (T8) ;
- l'environnement lu par `const { env } = process` ou `require("node:process")` (T9) ;
- des désactivations dans `docker/` et `drizzle/` (T10) ;
- les noms `(utils)/`, `utils2.ts`, `utilities.ts` (T11) ;
- `ctx.skip()` et `const s = it.skip` (T12) ;
- un `.service.tsx`, un `devisService.ts` ou un `index.ts` qui ré-exporte `core/db` (T13) ;
- un `any` explicite qui n'était qu'un avertissement (T14).

Faux refus : un message de commit qui cite `git reset --hard`, `git config --get
core.hooksPath`, `echo HUSKY=0`, `grep ".env.local" docs/`, `rm -rf .worktrees/x`
(règle `deny`), `git push --dry-run` (règle `deny` sur `push -n`), le type `revert`.

Les deux tests montrent la même chose : un contrôle local qui lit du texte se contourne
toujours par une variante. Il protège contre l'erreur, pas contre la volonté de passer.

## Decision

1. **Principe.** Les garde-fous locaux (hooks git, permissions, hooks de Claude Code)
   arrêtent l'erreur et la distraction. **Le mur est la CI et la protection de
   branche** : `main` est protégée sur GitHub depuis le 2026-12-11 (pull request
   obligatoire, administrateurs compris, ni push forcé ni suppression). Les limites
   ci-dessous reviennent au jalon 05 (CI).
2. **Hook de l'agent**, découpé en modules sous `.claude/hooks/protection/` (règle des
   250 lignes) :
   - écriture refusée aussi sur `.claude/settings.local.json`, `package.json`,
     `biome.jsonc`, `vitest|playwright|next|drizzle.config.ts`, `.gitignore`,
     `.gitattributes`, `CLAUDE.md`, `AGENTS.md`, `.claude/agents|commands|skills/`,
     `scripts/preparer-worktree.mjs`. `.claude/rules/` et `AGENTS.local.md` restent
     modifiables ; `pnpm add` reste permis ;
   - une commande qui écrit, déplace ou supprime un fichier protégé est refusée :
     redirection, `tee`, `sed -i`, `rm`, `mv`, la destination de `cp`, `Set-Content`,
     `Out-File`, `Copy-Item`, et un interpréteur (`node`, `python`…) qui appelle une
     écriture (`writeFileSync`, `open(`…) sur un chemin protégé ;
   - chaque mot est lu sans guillemets et en minuscules, deux fois : barres obliques
     inverses changées en `/`, puis retirées ;
   - les options git abrégées sont reconnues (`--no-v…`, `--ha…`, `--for…`). `HUSKY=`
     est refusé sous toutes ses formes (`$env:HUSKY`, `SetEnvironmentVariable`), comme
     `GIT_CONFIG_*` ;
   - les destructions sont refusées : `git clean`, `git checkout .`, `git restore .` et
     `--source`, `rm -r` (avec ou sans `-f`) hors de `.worktrees/`, `find … -delete`,
     `git branch -D` hors de `chore/*` et `feature/*`, `Remove-Item -Re…`. Sont aussi
     refusés `git push --all`, `git commit-tree`, `git update-index --assume-unchanged`
     et `--skip-worktree` ;
   - un secret est refusé dès qu'un mot peut le désigner : `.env`, un nom en `.local`,
     un motif `.e*`, `.en?`, `.[e]nv`. Il en va de même pour un `grep -r` sur la racine,
     et pour un Grep dont `path` est la racine ou dont `glob` vise `*.local` ;
   - ne sont plus analysés : le texte d'un message de commit (`-m`), le motif d'un
     `grep`, une commande `echo` ou `grep` qui cite un motif, `git config --get|--list`.
3. **Amorçage d'un worktree.** La règle `Read(**/.env.*)` refuse `cp .env.local …`, car
   la source compte comme une lecture. Le nouveau script `node scripts/preparer-worktree.mjs
   <id>` copie les `.env*` (sauf `.env.example`) du dossier principal, trouvé par
   `git rev-parse --git-common-dir`, vers `.worktrees/<id>/`. Il n'affiche que les noms et
   ne remplace pas un fichier déjà présent. Le hook permet exactement cette commande.
4. **Permissions** : `Bash(rm -rf *)` est retiré (le hook gère, avec l'exception
   `.worktrees/`), ainsi que les quatre règles `git push -n` (sur `push`, `-n` veut dire
   `--dry-run`).
5. **Contrôles de code** :
   - `scripts/verifier-desactivations.mjs` contrôle tous les fichiers de code suivis. Il
     refuse toute mention de `process` et de `.env` dans `src/` hors de `src/core/env.ts`,
     `.skip` sous toutes ses formes dans un test, et les noms `utility`, `utilities`,
     numérotés (`utils2`) ou entre parenthèses ;
   - dependency-cruiser, `module-sans-infrastructure` : dans `src/modules/`, tout
     fichier sauf `*.repository.ts`, `*.schema.ts` et les tests du repository est sans
     infrastructure ;
   - Biome : `noExplicitAny` en erreur, `drizzle/` contrôlé (seul `drizzle/meta`,
     généré, est exclu) ;
   - le filtre `.env*` du pre-commit est insensible à la casse ;
   - commitlint admet le type `revert`.
6. **Formateur** : Biome est lancé par Node sans shell (plus d'avertissement DEP0190), et
   un chemin `/c/…` de Git Bash est converti en `C:/…`.

## Considered options

- **Tout refuser par liste de motifs, sans fin** — écarté : chaque variante en appelle une
  autre ; le mur est la CI.
- **Refuser tout Grep sans `path`** — écarté : l'outil deviendrait inutilisable.
- **Refuser l'import de `node:fs` dans `src/`** — écarté : le produit pourra lire des
  fichiers (pièces jointes) ; la lecture par concaténation reste une limite.
- **Garder `cp .env.local .worktrees/<id>/`** — conservé dans le hook, mais la règle
  `deny` l'arrête avant : le script le remplace.

## Consequences

Plus simple :
- chaque ligne TROU du testeur est refusée et chaque FAUX REFUS est permis, à deux
  exceptions près, voulues : `.claude/rules/` et `AGENTS.local.md` restent modifiables ;
- un message de commit, un `echo` ou un `grep` peuvent citer un motif interdit.

Plus difficile :
- `git branch -d` (en minuscules, comme tout le reste) est traité comme `-D` ;
  `git restore -S` comme `--source` ;
- lire un nom qui finit en `.local`, ou un motif `.e*`, est refusé même sans secret.

Limites connues, renvoyées au jalon 05 (CI) :
- **T4** — un `main` local créé avant les hooks n'a pas de pre-commit ; seule la
  protection de branche GitHub arrête le push ;
- **T5** — `git commit-tree` et `git update-index` lancés hors de Claude Code contournent
  pre-commit et commit-msg. Le pre-push lit la copie de travail : pousser une autre
  branche que celle qui est extraite (`git push origin x:refs/heads/y`) n'est pas vérifié ;
- **T8** — un script qui lit `.env.local` sans le nommer, un Grep sans `path` (il
  cherche depuis la racine), une variable shell qui compose le nom (`f=.e; cat
  ${f}nv`) ;
- **dans `src/`**, une lecture par concaténation de chaînes (`".en" + "v.local"`) ;
- **`e2e/` et la configuration à la racine** peuvent lire `process.env` (Playwright,
  Vitest) ;
- **un alias git** (`git config alias.x "reset --hard"`, puis `git x`) ;
- un hook de Claude Code ne protège que les sessions de Claude Code.
