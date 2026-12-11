---
validated: yes
track: chore
---
# Plan — Chore garde-fous-finitions

Branch: `chore/garde-fous-finitions`

## Goal
Dernier chore de garde-fous : corriger les 3 réserves graves et les points moyens du 3e
testeur indépendant (erreurs honnêtes d'un agent), puis s'arrêter — le reste va au jalon 05.

## Done when
**Réserves graves**
1. **Worktree sans hooks (N11)** : `scripts/preparer-worktree.mjs <id>` lance
   `pnpm install --frozen-lockfile` dans le worktree puis vérifie que `.husky/_` existe
   (sinon code 1, message en français) ; `.husky/pre-commit` et `.husky/pre-push` n'y
   peuvent rien (ils ne tournent pas) : le hook de l'agent refuse donc un `git commit` ou
   `git push` lancé dans un worktree (`.worktrees/<id>`, ou `git -C .worktrees/<id>`) dont
   `.husky/_` est absent, avec un message qui donne la commande d'amorçage.
2. **Faux refus de nettoyage** : suppression récursive **permise** sur `node_modules`,
   `.next`, `coverage`, `test-results`, `playwright-report`, `.ztp/evidence/…`,
   `.worktrees/<id>` (un id, jamais `.worktrees/*` ni `.worktrees` entier), à toute
   profondeur de ces noms ; `git rm -r <chemin suivi>` permis (Git garde l'historique).
   Ailleurs, la suppression récursive reste refusée **par toutes les voies** : `rm -r`,
   `rmSync`/`rmdirSync`/`fs.rm` (Node), `shutil.rmtree` (Python), `find … -exec rm`,
   `xargs rm`, `Get-ChildItem … | Remove-Item`, `cmd /c rd|rmdir /s`, `rimraf`,
   `[IO.Directory]::Delete`.
3. **Destructions git honnêtes refusées** : `git checkout -f`, `git checkout -- <chemin>`
   (dossier ou fichier suivi modifié), `git switch --discard-changes|-f`,
   `git restore <chemin>` sans `--staged`, `git stash clear|drop`, `git push --delete
   dev|main` et `:dev`/`:main`, `git branch -f dev|main`, `git update-ref`.
   `git restore --staged`, `git push --delete feature/x|chore/x` restent permis.

**Points moyens**
4. Le commentaire d'exception de gitleaks (`gitleaks` suivi de `:allow`) dans un fichier suivi → refusé par `scripts/verifier-desactivations.mjs` ;
   `.gitleaks.toml`, `.gitleaksignore` protégés en écriture.
5. Désactivations insensibles à la casse (`@TS-NOCHECK`, `Biome-Ignore`…).
6. Tests sautés par options vitest refusés : `{ skip: true }`, `{ fails: true }`,
   `skip()` / `ctx.skip()` / `context.skip(` dans un test.
7. Noms fourre-tout français interdits : `outil(s)`, `commun(s)`, `divers`, `partage`,
   `aide(s)`, mêmes formes que les noms anglais (préfixe, suffixe, numéro, parenthèses).
8. Configuration non remplaçable : `pnpm boundaries` → `depcruise src --config
   .dependency-cruiser.cjs` ; écriture protégée de `.dependency-cruiser.*`, `next.config.*`,
   `vitest.config.*`, `playwright.config.*`, `drizzle.config.*`, `biome.json*`,
   `tsconfig*.json`, `.npmrc`, `pnpm-workspace.yaml`, `.github/` ; le verifier refuse la
   présence de **deux** configurations concurrentes (ex. `.dependency-cruiser.json` à côté
   du `.cjs`, `next.config.js` à côté du `.ts`).
9. Chemins : `..` résolu avant comparaison pour toutes les règles ; suffixe `::$DATA` (et
   tout `:` après le nom de fichier sous Windows) retiré avant comparaison.
10. `bash -lc`, `bash -ec`, `sh -xc` (toute combinaison d'options finissant par `c`) relus.
11. Faux refus levés : `gh pr create|edit --body …`, `gh issue create|comment --body …`
    (le corps n'est pas analysé) ; `test -f|-e .worktrees/<id>/.env.local` ;
    `git config core.hooksPath` (lecture sans valeur) ; `git commit -F - <<'EOF' … EOF`
    (le corps du heredoc n'est pas analysé).
12. Grep/Glob : un Grep sur la racine est **permis** (il respecte `.gitignore`) ; restent
    refusés un chemin, un `glob` ou un motif qui visent explicitement `.env*`/`*.local`, et
    les options qui lèvent `.gitignore` côté Bash (`rg -u…`, `--no-ignore`).

**Preuves, une fois** (journal `.ztp/evidence/garde-fous-finitions/`) : rejouer les
scripts des 3 testeurs (`$S/retest`, `$S/durcis-outils`, `$S/final/outils`) — tous les cas
déjà conformes le restent ; chaque nouveau trou et faux refus du 3e rapport (N1, N2, N3,
N6, N7b, N7c, N11, destructions, nettoyage, chemins, `bash -lc`, faux refus) a son
nouveau verdict attendu ; `preparer-worktree` prouvé sur un worktree jetable (hooks
présents après) ; un commit dans un worktree sans `.husky/_` → refusé par le hook.

**Docs** : ADR 014 (finitions ; arrêt de la chasse aux variantes ; renvoi au jalon 05 :
CI sur chaque commit poussé, gitleaks avec la config de la CI, commitlint sur la plage,
protection de `main` **et** `dev`, CODEOWNERS sur `.github/`, `.husky/`, `.claude/`,
configs, `scripts/`) ; statut ADR 013 ; ADR 013 corrigé sur Grep via ADR 014 ;
`principes.md` ; `AGENTS.local.md` ; `install.sh`.

## Files
`.claude/hooks/proteger-fichiers.mjs`, `.claude/hooks/protection/*.mjs`,
`scripts/preparer-worktree.mjs`, `scripts/verifier-desactivations.mjs`, `package.json`
(script `boundaries` seulement), `docs/decisions/013-garde-fous-durcis.md` (statut),
`docs/decisions/014-garde-fous-finitions.md` (nouveau), `.claude/rules/principes.md`,
`AGENTS.local.md`, `AGENTS.md`, `docs/plans/garde-fous-finitions.md`.

## Escalation check
Code produit : non · migration : non · autorisation du produit : non · contrat d'API : non ·
règle métier : non · dépendance d'exécution : non.

## Verification
Les preuves ci-dessus, une fois ; `pnpm verifier` → 0 ; `install.sh --check` → 0 ; commit
passé par les hooks Husky.

## Tasks (ordered)
1. [x] Réserves graves 1 à 3 et leurs preuves.
2. [x] Points moyens 4 à 12 et leurs preuves.
3. [x] Rejeu complet des scripts des 3 testeurs.
4. [x] ADR 014, statut ADR 013, `principes.md`, `AGENTS.local.md`, `install.sh` ; commit.
