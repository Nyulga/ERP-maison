---
validated: yes
track: chore
---
# Plan — Chore fins-de-ligne-lf

Branch: `chore/fins-de-ligne-lf`

## Goal
Faire passer `pnpm verifier` dans le dossier principal sous Windows : fins de ligne LF
malgré `core.autocrlf=true`, et cache `.impeccable/` ignoré.

## Done when
- `.gitattributes` existe avec `* text=auto eol=lf`, et `*.ico`, `*.png`, `*.jpg` marqués
  `binary` ;
- `.gitignore` contient `/.impeccable/` ;
- `git add --renormalize .` ne produit **aucune** modification de contenu (l'index est déjà en LF) ;
- dans le worktree, après réécriture des fichiers suivis, `git ls-files --eol` ne montre
  **aucun** `w/crlf` ;
- `pnpm verifier` → exit 0 dans le worktree ;
- après fusion, dans le dossier principal : mêmes deux constats (`w/crlf` absent,
  `pnpm verifier` exit 0), avec le fichier `.impeccable/hook.cache.json` présent.

## Files
- `.gitattributes` (nouveau)
- `.gitignore`
- `docs/plans/fins-de-ligne-lf.md`

## Escalation check
- Code produit qui change un comportement : non · migration : non · autorisation : non ·
  contrat d'API : non · règle métier : non · dépendance d'exécution : non.

## Verification
Une fois, après la dernière modification : `git add --renormalize .` puis `git status`
(aucun fichier de contenu modifié) ; réécriture des fichiers suivis (suppression puis
`git checkout -- .`) ; `git ls-files --eol | grep w/crlf` vide ; `pnpm verifier` exit 0.
Rien d'autre : aucun code ne change.

## Tasks (ordered)
1. [x] Écrire `.gitattributes`.
2. [x] Ajouter `/.impeccable/` à `.gitignore`.
3. [x] Réécrire les fichiers suivis du worktree en LF, puis lancer la vérification.
