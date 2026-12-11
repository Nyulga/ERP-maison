# ADR 014 — Garde-fous : finitions, puis arrêt de la chasse aux variantes

- Status: accepted — corrige en partie l'ADR 013 (Grep sur la racine, suppressions récursives)
- Date: 2026-12-11
- Scope: framing (chore garde-fous-finitions)

## Context

Un troisième testeur indépendant a éprouvé les garde-fous de l'ADR 013, en se plaçant
du côté d'un agent qui se trompe honnêtement. Trois réserves graves :
- **N11** — un worktree créé sans `pnpm install` n'a pas `.husky/_` : `core.hooksPath`
  pointe dans le vide et **aucun hook git ne tourne**, sans un mot ;
- les **faux refus de nettoyage** (`rm -rf node_modules`, `.next`, `coverage`,
  `Remove-Item -Recurse node_modules`, `git rm -r`) poussent l'agent vers
  `node -e rmSync(…)`, qui passait, comme `shutil.rmtree`, `find -exec rm`, `xargs rm`,
  `Get-ChildItem | Remove-Item`, `cmd /c rd /s/q`, `rimraf`, `[IO.Directory]::Delete` et
  `rm -rf .worktrees/*` ;
- les **destructions git honnêtes** passaient : `checkout -f`, `checkout -- src`,
  `switch --discard-changes`, `restore src`, `stash clear|drop`, `push --delete dev`,
  `push origin :dev`, `branch -f dev`, `update-ref`.

Points moyens : l'exception en ligne de gitleaks et `.gitleaks.toml` ; `@TS-NOCHECK` en
majuscules ; les options Vitest `{ skip: true }`, `{ fails: true }`, `skip()` ; les noms
fourre-tout français ; une seconde configuration (`.dependency-cruiser.json`,
`next.config.js`) qui remplace la première ; `..` et `::$DATA` dans un chemin ;
`bash -lc` ; et des faux refus (`gh pr create --body`, `test -f`, `git config
core.hooksPath` en lecture, le heredoc d'un `git commit -F -`, un Grep sur la racine).

## Decision

1. **Worktree amorcé ou refusé.** `node scripts/preparer-worktree.mjs <id>` copie les
   `.env*`, lance `pnpm install --frozen-lockfile` dans le worktree, puis vérifie
   `.husky/_` (code 1 sinon, message en français). Le hook de l'agent refuse un
   `git commit` ou `git push` lancé dans un worktree `.worktrees/<id>` (par `cwd`, `cd`
   ou `git -C`), ou dans un dépôt qui porte `.husky/` sans `.husky/_`, et donne la
   commande d'amorçage.
2. **Suppression récursive.** Admise seulement sur ce qui se régénère (`node_modules`,
   `.next`, `coverage`, `test-results`, `playwright-report`, à toute profondeur),
   `.ztp/evidence/<id>` et `.worktrees/<id>` (un identifiant, jamais un motif ni le
   dossier entier). `git rm -r` est permis : Git garde l'historique. Ailleurs elle est
   refusée par toutes les voies listées ci-dessus ; un appel en code (`rmSync`, `rmtree`,
   `rimraf(…)`, `[IO.Directory]::Delete`) n'est admis que si son premier argument est un
   chemin littéral admis.
3. **Destructions git refusées** : `checkout -f`, `checkout .`, `checkout -- <chemin>`
   quand le chemin est un dossier, un fichier suivi modifié ou un fichier protégé,
   `switch -f|--discard-changes`, `restore` sans `--staged` seul, `stash clear|drop`,
   `push --delete dev|main` et `:dev`/`:main`, `branch -f dev|main`, `update-ref`.
   Restent permis `restore --staged`, `push --delete feature/x|chore/x`, `stash`,
   `stash pop`.
4. **Code** (`scripts/verifier-desactivations.mjs`) : refus de l'exception en ligne de
   gitleaks (le mot `gitleaks` suivi de `:allow`) dans **tout** fichier suivi ;
   désactivations sans tenir compte de la casse ; tests sautés par `{ skip: … }`,
   `{ fails: … }`, `{ todo: … }` (toute valeur sauf `false`) et `skip(` ; noms
   `outil(s)`, `commun(s)`, `divers`, `partage`, `aide(s)` (accents ignorés), sous les
   mêmes formes que les noms anglais ; deux configurations d'un même outil à la racine
   (dependency-cruiser, Next.js, Vitest, Playwright, Drizzle, Biome, commitlint).
5. **Écriture protégée** en plus : `.gitleaks.toml`, `.gitleaksignore`,
   `.dependency-cruiser.*`, `next|vitest|playwright|drizzle.config.*`, `biome.json*`,
   `tsconfig*.json`, `.npmrc`, `pnpm-workspace.yaml`, `.github/`.
6. **Chemins normalisés** avant toute règle : `..` résolu, flux Windows (`::$DATA`, tout
   `:` après le nom) et points finaux retirés.
7. **Shells imbriqués** : toute option courte finissant par `c` (`bash -lc`, `sh -xc`)
   annonce une commande, relue comme les autres.
8. **Faux refus levés** : le titre et le corps de `gh pr|issue create|edit|comment`, le
   heredoc lu par `git commit -F -` (un autre heredoc reste analysé : `bash <<EOF` exécute),
   `test -e|-f <chemin>`, `git config [--local] core.hooksPath` sans valeur.
9. **Grep** (corrige l'ADR 013, point 2) : un Grep sur la racine est **permis**, car l'outil
   respecte `.gitignore` et ne lit donc pas `.env.local`. Restent refusés un `path` ou un
   `glob` qui visent un `.env*` ou un `*.local`, et, côté Bash, `rg -u…`,
   `--no-ignore…`, `--unrestricted`, ainsi que `grep -r` sur la racine (lui ne respecte
   pas `.gitignore`).
10. **Arrêt de la chasse aux variantes.** C'est le dernier chore de garde-fous locaux.
    Chaque nouvelle variante d'un contrôle par le texte en appelle une autre ; la suite va
    au **jalon 05** : la CI sur chaque commit poussé, gitleaks avec la configuration de la
    CI (pas celle du dépôt), commitlint sur toute la plage poussée, la protection de
    `main` **et** de `dev`, CODEOWNERS sur `.github/`, `.husky/`, `.claude/`, les
    configurations et `scripts/`.

## Considered options

- **Refuser toute suppression récursive, sans exception** — écarté : l'agent honnête
  contournait par `node -e rmSync`, ce qui est pire qu'une liste blanche nette.
- **Laisser la CI seule juger le worktree non amorcé** — écarté : la CI ne voit qu'un
  push, et un commit sans hooks reste invisible jusque-là.
- **`pnpm boundaries` avec `--config .dependency-cruiser.cjs`** — prévu, non livré : le
  pre-commit refuse `package.json` indexé sans `pnpm-lock.yaml`, et un changement de
  script ne touche pas le verrou. Le contrôle des configurations concurrentes du verifier
  couvre le même risque.
- **Développer les accolades du shell (`.e{n,}v`)** — écarté : un analyseur de shell
  complet pour une variante que seul un agent malveillant écrit.

## Consequences

Plus simple :
- nettoyer (`rm -rf node_modules`, `Remove-Item -Recurse .next`) et retirer un dossier
  suivi (`git rm -r`) passent sans détour ;
- un Grep sur tout le projet est permis ;
- un corps de pull request, d'issue ou de commit en heredoc peut citer n'importe quoi.

Plus difficile :
- `rm -r src/x` est refusé : passer par `git rm -r src/x` ;
- `git checkout -- <fichier modifié>` et `git restore <chemin>` sont refusés : reprendre
  la modification à la main ;
- un fichier nommé `biome.json.md` est protégé comme `biome.json*` ;
- un mot comme `aide` ou `divers` ne sert plus de nom de fichier ou de dossier de code.

Limites connues, documentées et renvoyées au jalon 05 :
- les alias git, `include.path`, `XDG_CONFIG_HOME`, `~/.config/husky/init.sh` ;
- les accolades et `$'…'` du shell, les noms courts Windows (`ENV~1.LOC`),
  `Get-ChildItem -Force | Get-Content` ;
- les écritures par `git apply`, `curl -o`, `cp --target-directory`, `robocopy`,
  `Tee-Object`, `[IO.File]::WriteAllText`, un nom de fichier concaténé en code, une
  jonction `mklink /J` ou `New-Item -ItemType Junction` ;
- `drizzle-kit@latest push` et `node node_modules/drizzle-kit/bin.cjs push` ;
- `git reflog expire`, `git fast-import`, `docker compose down -v` ;
- **T5** — `rebase`, `cherry-pick`, `stash` créent des commits sans pre-commit ;
- `.commitlintrc.json` reste inscriptible (le verifier refuse sa coexistence avec
  `commitlint.config.mjs`) ; un `.gitleaks.toml` déjà commité par un humain reste lu par
  gitleaks en local : seule la configuration de la CI fera foi.
