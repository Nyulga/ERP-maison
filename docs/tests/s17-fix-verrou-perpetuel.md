---
validated: yes
validated by: reviewer
---
# Acceptance tests — s17-fix-verrou-perpetuel

> Written by the implementer in tests mode and committed with the tests, alone:
> `test(s17-fix-verrou-perpetuel): acceptance tests`. `ztp-gate tests-frozen s17-fix-verrou-perpetuel`
> finds that commit in the history and checks the files below have not changed since. The
> verdict is written by the reviewer in tests mode (`Test validation: agent`).

Work source : `docs/tickets/s17-fix-verrou-perpetuel.md` (issue #7), un seul critère, AC1.
`ztp-gate` n'est pas installé sur ce poste : le tableau a été vérifié à la main — 1 critère,
1 ligne, le nom porte son identifiant.

| Criterion | Test (file › name) | Red run (failing assertion) |
|---|---|---|
| AC1 | `src/modules/equipe/equipe.verrou.test.ts › AC1 — un 5e essai interrompu ne bloque pas l'identifiant plus de 15 min après le refus suivant` | `:55` `toBe(true)` — le bon mot de passe, 15 min + 1 s après le refus du rang 6, est encore refusé (`ok: false`) |

Test de couche du plan, hors tableau, écrit dans le fichier figé de s01 :

| Test (file › name) | Red run |
|---|---|
| `src/modules/equipe/compteur-echecs.repository.int.test.ts › poserVerrouSiAbsent — pose un verrou absent, ne remplace jamais un verrou existant` | `:87` `toEqual` — `verrouilleJusqua: null` au lieu de `APRES` (squelette sans écriture) ; 2e passage |

Commande : `pnpm vitest run src/modules/equipe/equipe.verrou.test.ts src/modules/equipe/compteur-echecs.repository.int.test.ts src/modules/equipe/equipe.service.test.ts src/modules/equipe/equipe.connexion.test.ts`
→ exit 1 ; 6 tests, 2 rouges sur leur assertion (ceux ci-dessus), aucun sur un import ou
une mise en place ; 4 verts : `reserverEssai — …` (repris), AC2, AC7 et F1 de s01.
Base des tests d'intégration : `erp_test` locale (docker compose, 5432). Budget : 2/25.

AC1, ce que le test fixe : 4 échecs, puis un 5e essai qui lève (faux repository) après la
réservation de son rang ; le rang 6 avec le **bon** mot de passe est refusé à l'égal d'un
échec ordinaire ; encore refusé à 15 min − 1 s ; accepté à 15 min + 1 s, une session
ouverte. La borne basse empêche une « correction » qui effacerait le compteur sans verrou.

## Contrat posé par les squelettes

- `RepositoryEquipe` (`equipe.types.ts`) : `lireTentatives` et `enregistrerTentatives`
  retirés (F8, décision Q1 a du plan) ; nouveau `poserVerrouSiAbsent(email,
  verrouilleJusqua): Promise<void>` — pose le verrou seulement si la ligne existe et n'en a
  aucun ; jamais de remplacement. La durée reste au service.
- `equipe.repository.ts` : les deux fonctions retirées ; `poserVerrouSiAbsent` est un
  squelette neutre (`async () => undefined`).
- `equipe.connexion.ts` (écart déclaré, voir plus bas) : `verrouillerSiDernierEssai`
  appelle `poserVerrouSiAbsent` au lieu de `enregistrerTentatives`, seul moyen de garder le
  service compilable une fois `enregistrerTentatives` retiré du contrat. La branche de refus
  au-delà du rang 5 n'est pas touchée (tâche 3).

## Fichiers figés de s01 repris (décision du plan, tâche 1)

Aucune assertion de s01 retirée ni affaiblie.

- `src/modules/equipe/test/faux-repository.ts`
  - `lireTentatives` et `enregistrerTentatives` retirés (plus dans le contrat) ;
  - `poserVerrouSiAbsent` ajouté, **même condition que le vrai** : écrit seulement sur une
    ligne existante dont `verrouilleJusqua` est nul ; aucun seuil, aucune durée ;
  - `interrompreProchaineRecherche()` : le prochain `trouverMembreParEmail` lève, une seule
    fois — l'essai interrompu d'AC1. Sans appel, le comportement est celui d'avant.
  - Pourquoi : le faux implémente le contrat ; AC1 a besoin d'un 5e essai interrompu.
- `src/modules/equipe/compteur-echecs.repository.int.test.ts`
  - `:35` lisait le compteur par `lireTentatives` (`echecs === 20`) ; il le lit désormais
    par l'essai suivant, `reserverEssai(...).rang === 21` — même fait (20 rangs comptés
    en base), lu par le code testé ;
  - `:40, :51` préparaient les lignes « verrou en cours » et « verrou échu » par
    `enregistrerTentatives` ; elles passent par `poserTentatives`, une insertion Drizzle
    directe dans `tentatives_connexion` (préparation seulement : les assertions appellent
    toujours `reserverEssai`). Les assertions `{ rang: 6, APRES }` et `{ rang: 1, null }`
    sont inchangées ;
  - ajout du test de couche `poserVerrouSiAbsent — …`, dans une transaction annulée
    (`dansUneTransactionAnnulee`, règle `tests-par-couche`), sur son propre e-mail ;
  - en-tête mis à jour.
  - Pourquoi : `lireTentatives` et `enregistrerTentatives` sortent du contrat (F8).

Inchangés (`git diff dev` vide) : `equipe.service.test.ts`, `equipe.connexion.test.ts`,
`equipe.repository.int.test.ts`, `test/fabriques.ts`.

## Vérification de faisabilité (édits jetables, restaurés)

Copies des deux fichiers de production dans le dossier temporaire de la session, puis
restauration octet pour octet (empreintes SHA-256 identiques, vérifiées) :
- conception du plan (UPDATE `… AND verrouille_jusqua IS NULL` ; refus au-delà du rang 5
  sans verrou → `poserVerrouSiAbsent(maintenant + 15 min)`) : **6/6 verts** sur les quatre
  fichiers — le jeu est satisfiable ;
- même conception, UPDATE **sans** `IS NULL` et appel sans condition dans le service :
  couche rouge à `:92` (`verrouilleJusqua` remplacé par `BIEN_APRES`). AC7 reste vert dans
  ce cas, parce que le faux garde sa condition : seule la vraie base prouve le `IS NULL`,
  comme le dit le plan.

## Écarts au plan

- `equipe.connexion.ts` est modifié dès le commit de tests (une ligne, voir « Contrat ») :
  sans cela le contrat sans `enregistrerTentatives` ne compile pas et le hook
  (`pnpm typecheck`) refuse le commit. Comportement inchangé au rang 5 sur le faux
  (AC7 et F1 verts) ; sur la vraie base, le squelette ne pose plus aucun verrou jusqu'à la
  phase de code.
- Le retrait de `lireTentatives` et `enregistrerTentatives` du vrai repository (tâche 2)
  est fait ici pour la même raison (objet typé `RepositoryEquipe`).
- Le nouveau test de couche tourne en transaction annulée, et non par le pool comme le
  test `reserverEssai` du même fichier : il n'a pas besoin de connexions simultanées.

## Frozen files
- src/modules/equipe/equipe.verrou.test.ts
- src/modules/equipe/compteur-echecs.repository.int.test.ts
- src/modules/equipe/test/faux-repository.ts
- src/modules/equipe/test/fabriques.ts
- src/modules/equipe/equipe.service.test.ts
- src/modules/equipe/equipe.connexion.test.ts
- src/modules/equipe/equipe.repository.int.test.ts

## Findings

Revue en mode tests (relecteur, contexte neuf), sur le commit `6eba42c`. Verdict :
**`validated: no`**, à cause d'un constat majeur (T1). Tout le reste est validé.

### T1 (majeur) : le test de couche ne vérifie pas la clause `email` de `poserVerrouSiAbsent`

`compteur-echecs.repository.int.test.ts:78-97` ne vérifie que la condition `IS NULL`. Une
vérification de neutralisation, faite pour de faux puis annulée, l'a montré : la conception
du plan sans `eq(tentativesConnexion.email, email)` (donc `UPDATE … WHERE verrouille_jusqua
IS NULL` seulement) laisse ce fichier **vert à 2/2**. Sans `IS NULL`, il est rouge à 1/2.

- Règle : `testing-doctrine` (au niveau persistance, tester la clause de propriété de chaque
  requête) et `tests-par-couche` (« pour chaque requête, le cas autre … → refusé ou vide »).
  Ici, `tentatives_connexion` n'a pas d'entreprise : c'est l'e-mail qui fait office de
  propriétaire.
- Pourquoi c'est grave : sans cette clause, un seul refus au-delà du rang 5 verrouille pour
  15 minutes **tous** les identifiants qui ont une ligne sans verrou. Quelqu'un qui tape 6
  fois un faux e-mail bloquerait toute l'équipe, encore et encore. AC1 passe par le faux
  repository et ne peut pas le voir.
- Correction attendue (même test, budget inchangé) : dans la même transaction annulée,
  réserver un essai pour un second e-mail, sans verrou, avant le premier
  `poserVerrouSiAbsent(EMAIL_VERROU, APRES)`. Ensuite, vérifier que
  `reserverEssai(autre e-mail, DEBUT)` renvoie bien `verrouilleJusqua: null`. Le refaire
  ensuite à la main sans la clause `email` : le fichier doit devenir rouge.

### Validé (constaté, pas seulement lu dans le compte rendu de l'implémenteur)

- **Contrôle `acceptance-tests` fait à la main** (`ztp-gate` absent) : 1 critère, 1 ligne,
  et le nom `AC1 — …` est le même dans le plan, dans ce fichier et dans
  `equipe.verrou.test.ts:27`. Le test est au niveau service avec le faux repository, ce
  que prévoit la doctrine pour une règle métier. Il n'y a pas de test hors plan. Budget :
  2/25 (`Test budget` du manifeste), sans dépassement déclaré.
- **Tests rouges pour la bonne raison** : `pnpm vitest run` sur les 4 fichiers → exit 1, 6
  tests, 2 rouges, chacun sur son assertion : `equipe.verrou.test.ts:55` (`false` au lieu
  de `true`) et `compteur-echecs…:85` (`verrouilleJusqua: null`). Aucun n'échoue sur un
  import. AC2, AC7, F1 et `reserverEssai` de s01 restent verts.
- **Les tests peuvent passer** : avec la conception du plan, appliquée pour de faux puis
  annulée, les 6 tests sont verts. Un service qui effacerait le compteur au lieu de poser
  un verrou serait attrapé par la borne à 15 min − 1 s.
- **Fichiers figés de s01** :
  - avant, la ligne `:35` vérifiait le compteur en base (`echecs === 20`). Elle vérifie
    maintenant que l'essai suivant a le rang 21 (`reserverEssai(...).rang === 21`). C'est
    la même preuve : la colonne vaut 20 si et seulement si l'essai suivant reçoit 21, et la
    lecture passe désormais par le code testé ;
  - la préparation `poserTentatives` refait exactement l'ancien `enregistrerTentatives`
    (insertion, ou mise à jour si la ligne existe). Les assertions `{6, APRES}` et
    `{1, null}` sont inchangées ;
  - `equipe.service.test.ts`, `equipe.connexion.test.ts`, `equipe.repository.int.test.ts`,
    `fabriques.ts`, l'ADR 018 et `drizzle/` : `git diff dev` vide ;
  - le `poserVerrouSiAbsent` du faux repository applique la même condition que l'`UPDATE`
    prévu (ligne existante, verrou nul), sans seuil ni durée. C'est une écriture
    conditionnelle du contrat, pas une règle métier, et la vraie base la vérifie.
    `interrompreProchaineRecherche` ne fait qu'injecter une panne, une seule fois, et rien
    sans appel.
- **Écarts déclarés, acceptés** :
  1. l'appel à `poserVerrouSiAbsent` au rang 5 dans `equipe.connexion.ts` : sans lui, le
     code ne compile plus une fois `enregistrerTentatives` retiré du contrat. Sur le faux
     repository, le comportement ne change pas (au rang 5, le verrou est toujours nul) ;
  2. le retrait des méthodes dans le vrai repository : sans lui, TypeScript refuse les
     propriétés en trop d'un objet typé `RepositoryEquipe` ;
  3. la transaction annulée pour le nouveau test de couche : c'est la règle
     `tests-par-couche`, et ce test n'a pas besoin de connexions simultanées ;
  4. le point (3) du plan ne peut pas rendre AC7 rouge, c'est confirmé : avec un appel sans
     condition dans le service, les 4 tests de service restent verts. L'écriture
     conditionnelle porte seule l'invariant, et le test de couche le vérifie (rouge sans
     `IS NULL`).
- Les modifications de neutralisation ont été annulées : `git diff --exit-code` propre.


### Réponse de l'implémenteur (2e passage)

1. T1 (majeur) — corrigé, même test, budget inchangé (2/25).
   `compteur-echecs.repository.int.test.ts` : dans la même transaction annulée, un essai est
   réservé pour un second e-mail sans verrou (`EMAIL_VOISIN`) avant le premier
   `poserVerrouSiAbsent(EMAIL_VERROU, APRES)` ; après la pose, `reserverEssai(EMAIL_VOISIN,
   DEBUT)` doit renvoyer `{ rang: 2, verrouilleJusqua: null }` (`:92`). Aucune autre ligne
   du fichier ne change ; `equipe.verrou.test.ts`, le faux repository et les squelettes
   sont inchangés.

Red run (`pnpm vitest run src/modules/equipe/equipe.verrou.test.ts src/modules/equipe/compteur-echecs.repository.int.test.ts`) :
exit 1, 3 tests, 2 rouges sur leur assertion — AC1 `equipe.verrou.test.ts:55` (`toBe(true)`,
le bon mot de passe encore refusé à 15 min + 1 s) ; couche `compteur-echecs…:87`
(`verrouilleJusqua: null` au lieu de `APRES`) — et `reserverEssai — …` vert. Aucun rouge sur
un import ou une mise en place.

Preuve à la main (édits jetables de `equipe.repository.ts` et `equipe.connexion.ts`,
copiés puis restaurés octet pour octet : SHA-256 identiques, `git diff --exit-code HEAD`
propre sur les deux fichiers) :
- conception du plan (`UPDATE … WHERE email = $2 AND verrouille_jusqua IS NULL` ; refus
  au-delà du rang 5 sans verrou → `poserVerrouSiAbsent(maintenant + 15 min)`) : **6/6
  verts** sur les quatre fichiers (`equipe.verrou`, `compteur-echecs`, `equipe.service`,
  `equipe.connexion`) ;
- même conception **sans la clause `email`** (`WHERE verrouille_jusqua IS NULL` seul) :
  couche **rouge à `:92`**, `verrouilleJusqua` de `EMAIL_VOISIN` à `APRES` au lieu de
  `null` (1 rouge, 1 vert sur le fichier).

### Revue du 2e passage (relecteur, commit `77d0ef7`)

Verdict : **`validated: yes`**. T1 est **fermé, preuve à l'appui**. Il ne reste aucun
constat ouvert.

- **Périmètre** : `git diff --stat 6eba42c 77d0ef7` ne touche que
  `compteur-echecs.repository.int.test.ts` (+7 lignes : `EMAIL_VOISIN`, sa réservation et
  l'assertion `:92`) et ce fichier. Les autres fichiers de test de s01, `fabriques.ts`,
  l'ADR 018 et `drizzle/` restent identiques à `dev` (`git diff dev` vide). Le budget
  reste à 2/25 : aucun test n'a été ajouté.
- **Les nouveaux tests échouent d'abord, pour la bonne raison** : `pnpm vitest run` sur
  les 4 fichiers → exit 1, 6 tests, 2 rouges sur leur assertion :
  `equipe.verrou.test.ts:55` et `compteur-echecs…:87`. Les 4 autres sont verts.
- **Preuve que T1 est corrigé** (modifications temporaires de `equipe.repository.ts` et
  `equipe.connexion.ts`, puis restaurées ; `git diff --exit-code` propre) :
  - conception du plan, avec la clause `email` et la condition `IS NULL` : **6/6 verts** ;
  - sans la clause `email` : **rouge à `:92`**. Le voisin reçoit
    `verrouilleJusqua: 2026-03-02T08:01:00.000Z` au lieu de `null` (1 rouge sur 2) ;
  - sans la condition `IS NULL` : **rouge à `:99`**, car le verrou est remplacé par
    `BIEN_APRES` (1 rouge sur 2).

  Les deux clauses de `poserVerrouSiAbsent` sont donc chacune protégées par une assertion.
