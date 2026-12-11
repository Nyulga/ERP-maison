# Research — Story s17-fix-verrou-perpetuel

Work source: `docs/tickets/s17-fix-verrou-perpetuel.md` (issue #7, révision 2026-12-11T18:09:10Z).

## The five structuring facts
1. **Le défaut est confirmé à la lecture.** `estRefuseSansVerifier` (`src/modules/equipe/equipe.connexion.ts:52-55`) refuse tout rang > 5, verrou ou non ; le seul écrivain du verrou est `verrouillerSiDernierEssai` (`:81-95`), appelé **après** `trouverMembreParEmail` et argon2 (`:129-132`). La remise à 1 n'a lieu que sur un verrou **échu** (`equipe.repository.ts`, `reserverEssai`, `CASE WHEN verrou <= maintenant`) et l'effacement que sur un succès (`:135`). Une ligne `echecs ≥ 5, verrouille_jusqua NULL` n'a donc aucune issue.
2. **Pas de migration** : la colonne `verrouille_jusqua` existe (`equipe.schema.ts`, `tentativesConnexion`). Pas d'écran, pas de dépendance.
3. **F8 touche un test figé de s01.** `lireTentatives` n'est appelé que par `compteur-echecs.repository.int.test.ts:35` (et le faux repository). Et si le verrou du rang 5 passe par une écriture conditionnelle (correction du ticket), `enregistrerTentatives` n'a plus d'appelant en production non plus : il ne reste que `compteur-echecs.repository.int.test.ts:40,51`. Les retirer oblige à reprendre ce test figé.
4. **Le faux repository de s01 est figé** (`src/modules/equipe/test/faux-repository.ts`, liste figée étendue par la correction F1 de s01) : la nouvelle méthode du contrat doit y être ajoutée, et le test AC1 a besoin d'un `trouverMembreParEmail` qui lève au rang 5.
5. **F7 : l'ADR 018 est immuable** une fois sur `dev` (AGENTS.md, « Decisions ») : compléter son §5 se fait par un **nouvel ADR** qui le remplace sur ce point, pas en le réécrivant.

## Target story
AC1 — Si l'essai de rang 5 s'interrompt avant d'écrire son verrou, l'essai suivant est refusé, et le bon mot de passe est accepté 15 min + 1 s après ce refus. Plus F7 (ADR) et F8 (code mort), sans critère testé.

## Current state of the code
- `seConnecter` (`equipe.connexion.ts:113-137`) : validation → `reserverEssai` (atomique, `INSERT … ON CONFLICT DO UPDATE … RETURNING`) → refus sans vérification si verrou en cours ou rang > 5 → membre + argon2 → échec : `verrouillerSiDernierEssai` (rang ≥ 5 : `enregistrerTentatives` avec verrou = maintenant + 15 min) ; succès : `effacerTentatives` + session.
- Contrat `RepositoryEquipe` (`equipe.types.ts:83-94`) : `lireTentatives`, `enregistrerTentatives`, `reserverEssai`, `effacerTentatives`.
- Tests existants qui tiennent la règle : `equipe.service.test.ts` AC7 (`:78`, dont « verrou réécrit à chaque refus → rouge », revue s01) et F1 (`equipe.connexion.test.ts:23`) ; `compteur-echecs.repository.int.test.ts:22` (atomicité, verrou échu/en cours).

## Anchor points
- `equipe.connexion.ts` : branche de refus sans vérification (`:127`) et `verrouillerSiDernierEssai`.
- `equipe.repository.ts` : nouvelle écriture conditionnelle du verrou ; retrait de `lireTentatives` (et de `enregistrerTentatives` s'il n'a plus d'appelant).
- `equipe.types.ts` (contrat), `test/faux-repository.ts` (même contrat), `compteur-echecs.repository.int.test.ts`.
- `docs/decisions/` : nouvel ADR (suivant : 021).

## Verified APIs / functions
- `DUREE_VERROU_MS = 15 * MINUTE_MS`, `ECHECS_AVANT_VERROU = 5` — `equipe.connexion.ts:30-31`.
- `EssaiReserve { rang, verrouilleJusqua }` — `equipe.types.ts`.
- Drizzle `update(table).set({...}).where(and(eq(...), isNull(...)))` : `isNull` est exporté par `drizzle-orm` (comme `and`, `eq`, `sql` déjà importés `equipe.repository.ts:6`) — à vérifier dans `node_modules/drizzle-orm` à l'implémentation.
- `uneHorlogeReglable().avancer(ms)` — `equipe/test/fabriques.ts:17`.

## Traps & constraints
- **Un verrou en cours n'est jamais prolongé** : le refus de rang > 5 ne doit écrire le verrou **que s'il est absent** ; sinon le test AC7 de s01 (`equipe.service.test.ts:116`) rougit.
- **Course entre le rang 5 et un refus rapide** : si un refus de rang 6 pose le verrou avant que le rang 5 ait fini argon2, le rang 5 ne doit pas le réécrire (même condition « si absent »).
- **Le faux repository doit tenir la même condition** que le vrai ; seule la vraie base prouve l'atomicité de la condition (`tests-par-couche`).
- **Tests figés de s01** modifiés (`faux-repository.ts`, `compteur-echecs.repository.int.test.ts`) : uniquement dans le commit `test(s17-fix-verrou-perpetuel): acceptance tests`, revus en mode tests.
- Hooks : gitleaks hors du PATH de la session (le préfixer pour `git commit`).

## Open questions
- **Q1 — F8 jusqu'où ?** (a) retirer `lireTentatives` **et** `enregistrerTentatives` (plus d'appelant), en réécrivant la préparation du test de couche par une insertion SQL directe ; (b) retirer `lireTentatives` seulement, `enregistrerTentatives` restant pour le rang 5 (mais alors le rang 5 n'est pas conditionnel) ; (c) garder les deux et le dire. Recommandation : (a).
- **Q2 — F7** : nouvel ADR 021 qui complète l'ADR 018 §5 (recommandé, règle d'immuabilité), ou retouche de l'ADR 018.

## Real complexity
**3**, comme le ticket : peu de code, mais une règle de sécurité sous accès simultanés, et deux fichiers figés de s01 à reprendre proprement.
