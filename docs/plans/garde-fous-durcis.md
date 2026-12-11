---
validated: yes
track: chore
---
# Plan — Chore garde-fous-durcis

Branch: `chore/garde-fous-durcis`

## Goal
Corriger les trous et les faux refus trouvés par le second testeur indépendant (tableau
validé par le PO), et poser le principe : garde-fous locaux = contre l'erreur ; CI et
protection de branche = le mur.

## Done when
**Hook de l'agent** (`.claude/hooks/proteger-fichiers.mjs`) :
1. T1/T3 : écriture refusée aussi sur `.claude/settings.local.json`, `package.json`,
   `vitest.config.ts`, `playwright.config.ts`, `next.config.ts`, `drizzle.config.ts`,
   `.gitignore`, `.gitattributes`, `CLAUDE.md`, `AGENTS.md`, `.claude/agents/`,
   `.claude/commands/`, `.claude/skills/`, `scripts/preparer-worktree.mjs`
   (`.claude/rules/` et `AGENTS.local.md` restent modifiables). `pnpm add` reste permis.
2. T2 : une commande Bash/PowerShell qui **écrit, déplace ou supprime** un fichier protégé
   (`>`, `>>`, `tee`, `sed -i`, `rm`, `mv`, `cp … <protégé>`, `Set-Content`, `Out-File`,
   `writeFileSync`…) est refusée.
3. T7 : toutes les comparaisons en minuscules (chemins et commandes) ; même chose dans le
   filtre `.env*` du pre-commit.
4. T6 : avant analyse, la commande est normalisée (guillemets vides, `''`, `""`, `\`
   retirés) ; les options git abrégées sont reconnues (`--no-v…`, `--har…`, `--force…`) ;
   `export "HUSKY"=0`, `[Environment]::SetEnvironmentVariable('HUSKY'…)`,
   `GIT_CONFIG_KEY_*`/`core.hooks\Path` refusés.
5. Destruction refusée : `git clean`, `git checkout -- .`/`git checkout .`, `git restore .`
   (et `--source`), `rm -r` (avec ou sans `-f`) hors `.worktrees/`, `find … -delete`,
   `git branch -D` sauf sur `chore/*` et `feature/*`, `Remove-Item -Re…` hors `.worktrees/`.
6. Faux refus levés : le texte d'un message de commit (`-m "…"`, `-F`) n'est pas analysé ;
   `git config --get …` et `git config --list` permis ; `echo`/`grep` qui *mentionnent* un
   motif sans l'exécuter permis quand aucun fichier `.env*` n'est lu.
7. **Amorçage d'un worktree** : nouveau `scripts/preparer-worktree.mjs <id>` qui copie les
   `.env*` (sauf `.env.example`) du dossier principal vers `.worktrees/<id>/` **sans jamais
   afficher leur contenu** ; le hook permet exactement `node scripts/preparer-worktree.mjs
   <id>` ; la règle `deny` ne voit pas ce script (limite T8 assumée et documentée).
   Convention ajoutée dans `AGENTS.local.md`.

**Permissions** (`.claude/settings.json`) : retirer `Bash(rm -rf *)` (le hook gère, avec
l'exception `.worktrees/`) et les 4 règles `git push -n` (sur `push`, `-n` = `--dry-run`).

**Contrôles de code** :
8. T9 : `scripts/verifier-desactivations.mjs` refuse toute mention de l'identifiant
   `process` dans `src/` hors de `src/core/env.ts`, et la chaîne `.env` dans `src/`.
9. T10 : le script contrôle tous les fichiers suivis (`git ls-files`) de types code, pas
   seulement `src`, `e2e`, `scripts` et la racine.
10. T11 : noms interdits élargis (`utilities`, `utils2`, segments entre parenthèses).
11. T12 : `.skip` sous toutes ses formes (`ctx.skip(`, `= it.skip`) refusé dans les tests.
12. T13 : dependency-cruiser : dans `src/modules/`, **tout fichier** sauf
    `*.repository.ts` et `*.schema.ts` est sans infrastructure (`drizzle-orm`, `pg`,
    `src/core/db/`, `src/adapters/`, `src/assemblage/`).
13. T14 : Biome `noExplicitAny` en erreur.
14. `commitlint.config.mjs` : type `revert` admis.
15. Formateur : chemin POSIX (`/c/…`) normalisé ; plus de `shell: true` (avertissement
    DEP0190 disparu).

**Preuves, une fois** (journal `.ztp/evidence/garde-fous-durcis/`) : rejouer **chaque ligne
TROU et FAUX REFUS** du rapport du testeur (script `$S/retest/simuler2.mjs` et `lot*.sh`) →
TROU désormais refusé, FAUX REFUS désormais permis ; les cas OK du rapport restent OK.
`node scripts/preparer-worktree.mjs essai` crée `.worktrees/essai/.env.local` sans rien
afficher (puis suppression du dossier d'essai).

**Docs** : ADR 013 (principe local/mur ; limites restantes T4 `main` sans hooks, T5
`commit-tree` et pre-push sur copie de travail, T8 script qui lit `.env` sans le nommer —
renvoyées au jalon 05 (CI) ; `main` protégée sur GitHub le 2026-12-11 : PR obligatoire,
administrateurs compris, ni push forcé ni suppression) ; ADR 012 : statut « partiellement
remplacé par 013 » ; ADR 011 : la règle `push -n` retirée ; `AGENTS.local.md` ;
`install.sh` relancé.

## Files
`.claude/hooks/proteger-fichiers.mjs`, `.claude/hooks/formater.mjs`, `.claude/settings.json`,
`scripts/verifier-desactivations.mjs`, `scripts/preparer-worktree.mjs` (nouveau),
`.dependency-cruiser.cjs`, `biome.json`, `commitlint.config.mjs`, `.husky/pre-commit`,
`docs/decisions/011-hooks-git-husky.md`, `docs/decisions/012-garde-fous-agent.md` (statut),
`docs/decisions/013-garde-fous-durcis.md` (nouveau), `.claude/rules/principes.md`,
`AGENTS.local.md`, `AGENTS.md`, `docs/plans/garde-fous-durcis.md`,
`.claude/hooks/protection/*.mjs` (nouveaux, écart 1).

## Écarts acceptés (coordinateur, 2026-12-11)
1. Le hook dépasserait 250 lignes : il est découpé en modules sous
   `.claude/hooks/protection/` (couverts par la protection de `.claude/hooks`).
2. Le hook refuse aussi `git commit-tree`, `git update-index --assume-unchanged` /
   `--skip-worktree` et `git push --all` (lignes TROU du testeur).
3. `biome.json` : `!drizzle` devient `!drizzle/meta` (Biome contrôle les `.ts` de `drizzle/`).
4. dependency-cruiser : `*.repository.int.test.ts` et `*.repository.test.ts` exemptés de la
   règle d'infrastructure des modules (tests DAO sur vraie base).
5. Documentés dans l'ADR 013 au lieu d'être refusés : Grep sans `path`, `.env` lu par
   concaténation de chaînes dans `src`, alias git.

## Escalation check
Code produit : non · migration : non · autorisation du produit : non · contrat d'API : non ·
règle métier : non · dépendance d'exécution : non.

## Verification
Les preuves ci-dessus, une fois ; `pnpm verifier` → 0 ; `install.sh --check` → 0 ; le
commit passe par les hooks Husky.

## Tasks (ordered)
1. [x] Contrôles de code (8 à 15).
2. [x] Hook : protections T1/T2/T3, casse, normalisation, destruction, faux refus.
3. [x] `preparer-worktree.mjs` et son exception dans le hook ; permissions.
4. [x] Preuves (rejouer tout le rapport du testeur).
5. [x] ADR 013, statuts ADR 011/012, `principes.md`, `AGENTS.local.md`, `install.sh` ; commit.
