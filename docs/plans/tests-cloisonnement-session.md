---
validated: yes
track: chore
---
# Plan — Chore tests-cloisonnement-session

Branch: `chore/tests-cloisonnement-session`

## Goal
Corriger l'issue #5 (constat F3 de s01 : la clause entreprise de la jointure de `lireSession`
n'est exercée par aucun test) et les mineurs F1 et F2 de la revue de s17.

## Done when
- Un test sur la vraie base prouve la clause `eq(membres.entrepriseId, sessions.entrepriseId)`
  de `lireSession` (`src/modules/equipe/equipe.repository.ts:111-117`) : une session dont
  l'entreprise n'est pas celle de son membre est lue comme `null`.
- Ce test est **vert** sur le code actuel, et **rouge** quand cette clause est retirée
  (changement temporaire, restauré octet pour octet, `git diff --exit-code` propre).
- Le commentaire de `equipe.connexion.ts:137-139` décrit les deux cas réels (rafale en cours,
  5e essai interrompu) — F1 de la revue de s17.
- `strategie.md` : la ligne 5 cite `equipe.verrou.test.ts` (AC1 de s17) et le test de couche
  `poserVerrouSiAbsent` ; la ligne 1 cite le nouveau test — F2 de la revue de s17.
- Aucun test existant modifié ; aucun code de production changé hors du commentaire.

## Files
- `src/modules/equipe/session-cloisonnee.repository.int.test.ts` (nouveau ; le suffixe
  `.repository.int.test.ts` est exigé par la règle `module-sans-infrastructure`)
- `src/modules/equipe/equipe.connexion.ts` — commentaire seulement
- `.claude/rules/tests/strategie.md` — lignes 1 et 5 du tableau

## Escalation check
- Code produit qui change de comportement : **non** (un test ajouté, un commentaire).
- Migration : non · Autorisation : non (le test prouve une protection qui existe déjà) ·
  Contrat d'API : non · Règle métier : non · Dépendance : non.

## Verification
Une fois, à la fin :
1. `pnpm vitest run src/modules/equipe/session-cloisonnee.repository.int.test.ts` → vert.
2. Clause retirée temporairement, même commande → rouge sur l'assertion ; restauration,
   `git diff --exit-code src/modules/equipe/equipe.repository.ts` propre.
Le hook de commit lance `pnpm verifier` et `pnpm typecheck` ; le hook d'envoi, `pnpm test`.

## Tasks (ordered)
1. [x] Nouveau test : deux entreprises installées par le repository `equipe`, dans une
   transaction annulée ; une session créée avec le membre de A et l'entreprise de B →
   `lireSession` renvoie `null` ; témoin : la session cohérente de A est bien lue.
2. [x] Preuve rouge/vert ci-dessus, consignée dans `docs/verif/tests-cloisonnement-session.md`.
3. [x] Commentaire F1 de `equipe.connexion.ts`.
4. [x] `strategie.md`, lignes 1 et 5 (F2).
5. [x] Un commit `test: la session est cloisonnée par l'entreprise de son membre`.
