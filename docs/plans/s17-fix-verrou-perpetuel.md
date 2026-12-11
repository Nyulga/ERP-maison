---
validated: yes
---
# Plan — Story s17-fix-verrou-perpetuel

Branch: `feature/s17-fix-verrou-perpetuel`
Research: `docs/research/s17-fix-verrou-perpetuel.md` — read it first; this plan does not repeat it.
Work source: `docs/tickets/s17-fix-verrou-perpetuel.md` (issue #7).

## Target story
Défaut F6 de s01 (majeur), avec F7 et F8 (mineurs). Complexité 3, piste `full`. Aucun écran,
aucune migration, aucune dépendance.
- AC1 — Si l'essai de rang 5 s'interrompt avant d'écrire son verrou, l'essai suivant est
  refusé, et le bon mot de passe est accepté 15 min + 1 s après ce refus.

| Décision | Choix |
|---|---|
| Correction F6 | tout refus sans vérification d'un rang > 5 **sans verrou en cours** pose un verrou de 15 min, par une écriture **conditionnelle** (seulement si `verrouille_jusqua IS NULL`) ; le verrou du rang 5 passe par la même écriture conditionnelle |
| Nouvelle méthode du contrat | `poserVerrouSiAbsent(email, verrouilleJusqua): Promise<void>` ; durée calculée par le service (`DUREE_VERROU_MS`), jamais par le repository |
| F8 (recommandé, Q1 a) | retirer `lireTentatives` **et** `enregistrerTentatives` du contrat, du vrai et du faux repository : plus d'appelant en production |
| F7 (recommandé, Q2) | nouvel ADR 021 qui complète l'ADR 018 §5 (rang réservé avant vérification ; refus sans vérification au-delà du 5e ; verrou posé aussi au refus, jamais prolongé) ; l'ADR 018 reste inchangé |

## Tasks (ordered)
1. [x] **Tests d'acceptation**, écrits d'abord, prouvés rouges sur leur assertion, commit
   `test(s17-fix-verrou-perpetuel): acceptance tests`, puis figés (tableau ci-dessous). Ce commit
   reprend aussi les deux fichiers figés de s01 touchés par le changement de contrat :
   `test/faux-repository.ts` (méthode `poserVerrouSiAbsent` avec la même condition ; retrait
   de `lireTentatives` et `enregistrerTentatives` ; possibilité de faire lever
   `trouverMembreParEmail` une fois) et `compteur-echecs.repository.int.test.ts` (l'assertion
   `:35` lit le rang par le `reserverEssai` suivant → 21 ; la préparation des verrous `:40,51`
   passe par une insertion SQL directe sur la vraie base). Aucune assertion de s01 affaiblie.
2. [x] **Repository** : `poserVerrouSiAbsent` = `UPDATE tentatives_connexion SET
   verrouille_jusqua = $1 WHERE email = $2 AND verrouille_jusqua IS NULL`, paramétré ;
   retrait de `lireTentatives` et `enregistrerTentatives` (`equipe.repository.ts`,
   `equipe.types.ts`).
3. [x] **Service** (`equipe.connexion.ts`) : dans la branche de refus sans vérification,
   rang > 5 et aucun verrou → `poserVerrouSiAbsent(email, maintenant + 15 min)` ;
   `verrouillerSiDernierEssai` (rang 5) passe par la même méthode. Commentaires mis à jour.
4. [x] **ADR 021** `docs/decisions/021-verrou-pose-au-refus.md` (F7).
5. [x] **Vérifications de fin** : `pnpm test` (une fois), `pnpm typecheck` (une fois, après la
   dernière modification), `pnpm verifier` ; relevé `docs/verif/s17-fix-verrou-perpetuel.md`.

## Run interdicts
- Aucune assertion de s01 supprimée ni affaiblie : `equipe.service.test.ts`,
  `equipe.connexion.test.ts`, `equipe.repository.int.test.ts` inchangés
  (`git diff dev -- <ces 3 fichiers>` vide).
- `docs/decisions/018-connexion-et-installation.md` inchangé (immuable).
- Aucune migration, aucun fichier sous `drizzle/`, aucune dépendance, aucun fichier protégé.
- Le message de refus reste le même dans tous les cas (s01 AC2) ; aucune information sur le
  verrou n'est renvoyée.
- Hors périmètre : #5 (clause entreprise de `lireSession`), #6 (purge).

## The point everything turns on
**L'écriture conditionnelle du verrou ne doit jamais prolonger un verrou en cours.** Trois
endroits où ça peut lâcher : (1) un `UPDATE` sans `AND verrouille_jusqua IS NULL` — le test
figé AC7 de s01 (`equipe.service.test.ts:116`, verrou réécrit à chaque refus) doit rester
vert ; (2) le faux repository qui n'appliquerait pas la même condition que le vrai — à
comparer avec le test de couche sur la vraie base ; (3) la branche de refus qui poserait un
verrou alors qu'un verrou en cours existe déjà — même test AC7.

## Files touched
`src/modules/equipe/{equipe.connexion,equipe.repository,equipe.types}.ts`,
`src/modules/equipe/test/faux-repository.ts`,
`src/modules/equipe/compteur-echecs.repository.int.test.ts`,
`src/modules/equipe/equipe.verrou.test.ts` (nouveau),
`docs/decisions/021-verrou-pose-au-refus.md`, `docs/tests/s17-fix-verrou-perpetuel.md`,
`docs/tickets/`, `docs/research/`, `docs/plans/` de s17.

## Acceptance tests

| Criterion | Test (file › name) | Layer |
|---|---|---|
| AC1 | `src/modules/equipe/equipe.verrou.test.ts › AC1 — un 5e essai interrompu ne bloque pas l'identifiant plus de 15 min après le refus suivant` | service, faux repository |

Test de couche, hors critère (1) :
- `compteur-echecs.repository.int.test.ts › poserVerrouSiAbsent — pose un verrou absent, ne remplace jamais un verrou existant` — seule la vraie base prouve la condition `IS NULL`.

Total : 2 tests sur un budget de 25 (+ le test de couche existant de s01, repris sans
affaiblissement).

## Test strategy
- AC1 : faux repository dont `trouverMembreParEmail` lève au rang 5 ; l'appel lève ; l'essai
  suivant (rang 6) est refusé ; 15 min + 1 s plus tard, le bon mot de passe ouvre une
  session. Rouge avant la correction (refusé à jamais).
- Non-régression : AC2, AC7, F1 de s01 inchangés et verts ; le test de couche de s01 garde
  ses assertions (rangs 1 à 20, verrou échu → 1, verrou en cours conservé).
- Pas d'E2E (aucun écran ni parcours changé), pas de build (aucune route) : `E2E scope: story`
  et `Build stage: ship-if-route` ne déclenchent rien.

## Definition of Done
- AC1 et le test de couche verts ; tests figés de s01 inchangés hors des deux fichiers repris.
- `pnpm test`, `pnpm typecheck`, `pnpm verifier` en code 0, consignés dans le relevé.
- Revue passée (`Ship allowed: yes`) ; issue #7 fermée après la fusion sur `dev`.
