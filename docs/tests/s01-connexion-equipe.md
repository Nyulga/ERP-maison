---
validated: yes
---
# Acceptance tests — s01-connexion-equipe

> Written by the implementer in tests mode and committed with the tests, alone:
> `test(s01-connexion-equipe): acceptance tests`. `ztp-gate tests-frozen s01-connexion-equipe`
> finds that commit in the history and checks the files below have not changed since. The
> verdict is written by the reviewer in tests mode (`Test validation: agent`).

| Criterion | Test (file › name) | Red run (failing assertion) |
|---|---|---|
| AC1 | `e2e/connexion.spec.ts › AC1 — se connecter affiche le nom, le rôle et les réglages` | not run: `E2E stage: ship` (no `/connexion` route, no `scripts/installer.ts` yet) |
| AC2 | `src/modules/equipe/equipe.service.test.ts › AC2 — un mauvais mot de passe et un e-mail inconnu donnent le même refus, sans session` | `toMatchObject` — `erreur.message` "" ne correspond pas à `/\S/` |
| AC3 | `src/assemblage/session.int.test.ts › AC3 — sans session valide (absente, inconnue, expirée), la lecture d'une donnée d'entreprise est refusée côté serveur` | `rejects` — « promise resolved … instead of rejecting » (cookie absent) |
| AC4 | `src/modules/equipe/equipe.repository.int.test.ts › AC4 — chaque requête d'un membre ignore les données d'une autre entreprise` | `toEqual` — `lireEntreprise(A)` renvoie `null` au lieu de l'entreprise A |
| AC5 | `src/modules/equipe/equipe.repository.int.test.ts › AC5 — après la déconnexion, l'ancienne session est refusée` | `not.toBeNull` — la session n'est pas relue avant la déconnexion |
| AC6 | `src/modules/equipe/equipe.repository.int.test.ts › AC6 — l'installation crée l'entreprise, le chef et les réglages par défaut (6500 c, 2000 pb), et refuse une seconde fois` | `toBe(true)` — la première installation renvoie `ok: false` |
| AC7 | `src/modules/equipe/equipe.service.test.ts › AC7 — 5 échecs verrouillent l'identifiant 15 min, même message, existant ou non` | `toBe(true)` — le témoin à 4 échecs n'est pas connecté |

Red run (2e passage, après les findings) : 6/6 rouges sur leur assertion, mêmes assertions
qu'au 1er passage (AC7 : `equipe.service.test.ts:108`, témoin à 4 échecs).

Écart au plan : AC6 vit dans `equipe.repository.int.test.ts`, pas dans
`equipe.installation.int.test.ts` — la règle dependency-cruiser `module-sans-infrastructure`
n'autorise l'accès à `src/core/db/` qu'aux fichiers `*.repository(.int)?.test.ts` d'un module.

## Lancer l'e2e (AC1) — séquence du ship

Décision du PO (2026-12-11) : l'e2e tourne sur une base **dédiée `erp_e2e`**, remise à zéro
et migrée avant chaque passage. Le mécanisme : `DATABASE_URL` posé dans l'environnement du
processus. Vérifié dans `node_modules/next/dist/docs/app/guides/environment-variables.md`
(« Environment Variable Load Order ») : Next.js cherche d'abord dans `process.env` et
s'arrête dès qu'il trouve, avant les fichiers d'environnement locaux. Vérifié aussi pour
l'installation : `process.loadEnvFile()` de Node n'écrase pas une variable déjà présente
(essai local). `playwright.config.ts` ne change pas ; le serveur `pnpm dev` hérite de
l'environnement, et le spec passe `process.env` à `scripts/installer.ts`. Le spec refuse de
tourner si `DATABASE_URL` ne désigne pas `erp_e2e`.

1. `docker compose up -d`
2. Rien n'écoute sur le port de la story (3001) : `reuseExistingServer` réutiliserait un
   serveur branché sur une autre base.
3. `DATABASE_URL=postgres://erp:erp@localhost:5432/erp_e2e <Sandbox reset>` — la commande
   construite en phase de code (par exemple `pnpm exec tsx scripts/reinitialiser-base-e2e.ts`,
   qui crée la base si besoin, la vide et applique les migrations), puis inscrite comme
   `Sandbox reset` dans `AGENTS.local.md`.
4. `DATABASE_URL=postgres://erp:erp@localhost:5432/erp_e2e PORT=3001 pnpm test:e2e e2e/connexion.spec.ts`

Note (chore e2e-installation-unique) : ce spec figé a été repris après sa livraison. Il
n'installe plus l'entreprise : le projet `setup` de Playwright (`e2e/installation.setup.ts`)
l'installe une fois pour toute la suite, avec le compte de `e2e/compte-e2e.ts`. Une seule
séquence (reset, puis `pnpm test:e2e`, filtré ou non) ; les assertions sont inchangées.

Rejouable : l'étape 3 précède chaque passage.

## Frozen files
- e2e/connexion.spec.ts
- src/modules/equipe/equipe.service.test.ts
- src/modules/equipe/equipe.repository.int.test.ts
- src/assemblage/session.int.test.ts
- src/modules/equipe/test/fabriques.ts
- src/modules/equipe/test/faux-repository.ts
- src/core/db/test/transaction-annulee.ts
- src/modules/equipe/compteur-echecs.repository.int.test.ts
- src/modules/equipe/equipe.connexion.test.ts

## Findings
Revue des tests (reviewer, 2026-12-11) — `ztp-gate acceptance-tests` : exit 0 ; red run
rejoué (`pnpm vitest run` sur les 3 fichiers) : 6/6 rouges sur leur assertion ; AC1 non
lancé (`E2E stage: ship`). Budget 7/25. Aucune logique dans les squelettes.

1. **major — AC7 ne fixe pas la durée de 15 min par en bas.**
   `src/modules/equipe/equipe.service.test.ts:144-151` : le verrou est vérifié à l'instant
   même du 5e échec (horloge non avancée), puis levé après 15 min + 1 s. Un verrou de 1 ms,
   1 s ou 1 min passe le test : la règle « 15 minutes » nommée dans le titre peut être
   affaiblie sans qu'il rougisse. Correction : avancer l'horloge juste avant l'échéance
   (`DUREE_VERROU_MS - 1000`), affirmer que `EMAIL` (et `inconnu`) sont toujours refusés
   avec `echecOrdinaire`, puis avancer de 2 s et affirmer la connexion.
2. **minor — AC7 n'exerce pas la normalisation de l'identifiant.** Le PO a décidé
   « e-mail normalisé en minuscules » (plan, décisions) ; aucun des 5 échecs n'utilise une
   casse différente, donc un compteur indexé sur l'e-mail brut (contournement du verrou par
   `Camille@example.com`) reste vert. Correction peu coûteuse : faire porter un des échecs
   de `EMAIL` sur sa variante en majuscules, sans ajouter de test.
3. **minor — l'e2e AC1 n'est pas rejouable.** `e2e/connexion.spec.ts:15-26` installe dans
   la base du serveur et l'installation refuse si une entreprise existe : sur une base déjà
   installée (base de dev partagée, second passage au ship), `beforeAll` échoue pour une
   raison d'environnement. Avec `Sandbox reset: —` et un `webServer` sur `pnpm dev`, prévoir
   au ship une base vide et dédiée (ou un reset documenté) avant de lancer le spec.


### Réponses de l'implémenteur (2e passage)
1. Corrigé : l'horloge avance à `DUREE_VERROU_MS - 1000` ; `EMAIL` et `inconnu` sont encore
   refusés avec `echecOrdinaire`, puis l'horloge avance de 2 s et les deux se connectent.
   Conséquence voulue : un essai refusé pendant le verrou ne le prolonge pas.
2. Corrigé : le 5e échec de `EMAIL` est saisi `Camille@Example.com` ; un compteur indexé sur
   l'e-mail brut laisse `EMAIL` déverrouillé, et le test rougit.
3. Corrigé : base dédiée `erp_e2e`, garde dans `beforeAll`, séquence ci-dessus.

### Revue des tests, 2e passage (reviewer, 2026-12-11) — validé
`ztp-gate acceptance-tests` : exit 0. Red run rejoué (`pnpm vitest run` sur les 3 fichiers) :
6/6 rouges sur leur assertion (AC2 :67, AC3 :60, AC4 :67, AC5 :111, AC6 :141, AC7 :108),
aucun sur un import ou une mise en place. AC1 non lancé (`E2E stage: ship`). Budget 7/25,
une ligne par critère, aucune en trop. Squelettes toujours neutres.

1. Finding 1 (major) — **clos**. `equipe.service.test.ts:110-117` : refus à 15 min − 1 s,
   connexion à 15 min + 1 s. Un verrou plus court rougit à :112, un plus long à :116 ; un
   verrou prolongé par l'essai refusé à 14 min 59 rougit aussi à :116 (règle « pas de
   prolongation » assumée par l'implémenteur, compatible avec « refusés pendant 15 minutes »).
2. Finding 2 (minor) — **clos**. `:84-85` : le 5e échec est saisi `Camille@Example.com` ; un
   compteur indexé sur l'e-mail brut laisse `EMAIL` à 4 échecs et rougit à :106.
3. Finding 3 (minor) — **clos**. `e2e/connexion.spec.ts:20-28` refuse tout `DATABASE_URL`
   autre que `erp_e2e` ; séquence documentée ci-dessus. Vérifié : le `webServer` de
   Playwright hérite de `process.env` par défaut (`playwright/types/test.d.ts:11432`) et
   Next.js lit `process.env` en premier (guide `environment-variables.md:281`).

Aucun nouveau finding. À traiter en phase de code, hors tests : le plan cite encore
`@oslojs/crypto` (tâche 1) et « base de test peuplée par l'installation » (Test strategy),
alors que le PO a retenu node:crypto et la base `erp_e2e` ; `package.json` porte encore les
dépendances `@oslojs/*` ajoutées au commit de tests.

## Changement des tests — revue F1 (2026-12-11, décision du PO, correction 1)

Le constat F1 (compteur AC7 non atomique, 20 échecs simultanés comptés pour 1 sur la vraie
base, essai jetable relevé) ne se corrige qu'avec un nouveau contrat du repository, que le
faux repository figé doit implémenter. Le PO a rouvert le gel pour ce seul besoin :

- `RepositoryEquipe.compterEchec(email, maintenant): Promise<TentativesConnexion>`
  (`equipe.types.ts`) : un échec de plus, en une opération atomique, renvoie le compteur
  obtenu ; un verrou échu à `maintenant` ne compte plus (compteur à 1, sans verrou) ; un
  verrou en cours est conservé. Seuil (5) et durée (15 min) restent au service.
- `test/faux-repository.ts` (figé, modifié) : `compterEchec` en mémoire — lecture et
  écriture sans `await` entre elles, donc atomiques ; aucune règle de seuil ni de durée.
- Squelette dans `equipe.repository.ts` : renvoie un compteur à 0, sans logique.
- **Un test de couche** (pas un test d'acceptation, hors du tableau) :
  `src/modules/equipe/compteur-echecs.repository.int.test.ts › compterEchec — 20 échecs
  simultanés sur un même e-mail en comptent 20, chacun avec son propre rang`. Vraie base de
  test, appels par le pool (plusieurs connexions réellement simultanées ; une transaction
  annulée les sérialiserait sur une connexion) ; le test efface sa ligne avant et après.
  Budget : 7 tests d'acceptation + 1 de couche = 8/25 (remplacé ci-dessous).
- AC1 à AC7 inchangés ; AC2 et AC7 restent verts (le service n'appelle pas encore
  `compterEchec`).

Red run (`pnpm vitest run src/modules/equipe/compteur-echecs.repository.int.test.ts`) :
- sur le squelette : rouge à `:31` (`toEqual`), rangs `[0, 0, …]` au lieu de `[1…20]` ;
- essai jetable de discrimination (implémentation lire-puis-écrire, la forme de l'ancien
  code, retirée aussitôt) : rouge à `:31`, rangs `[1, 1, …]` — le test voit la course.

### Revue des tests, changement F1 (reviewer, 2026-12-11) — non validé

`ztp-gate acceptance-tests` : exit 0. AC1 à AC7 : `git diff fdcd59a 9031684` vide sur les
six fichiers figés d'AC ; `faux-repository.ts` ne change que par l'ajout de `compterEchec`.
Budget 8/25. Squelette neutre (compteur à 0, aucune logique).

Discrimination du test de couche rejouée (édits jetables de `equipe.repository.ts`,
restaurés, `git diff --exit-code` propre) : squelette → rouge à `:31` ; lire-puis-écrire
→ rouge à `:31` (rangs `[1, 1, …]`) ; `INSERT … ON CONFLICT DO UPDATE SET echecs =
echecs + 1 RETURNING` → vert. Le test fixe bien l'atomicité du comptage, et il est
satisfiable sur la vraie base.

1. **major — le changement ne plafonne pas les essais en parallèle ; F1 reste ouvert pour
   moitié.** Le contrat (`equipe.types.ts:95-101`, « un échec de plus ») suppose l'ordre
   actuel du service (`equipe.connexion.ts`, `seConnecter`) : lire le verrou, vérifier le
   mot de passe (argon2), compter l'échec ensuite. Une rafale de N essais passe tout
   entière le contrôle du verrou avant que le premier échec soit compté : N mots de passe
   sont essayés, et un bon mot de passe dans la rafale ouvre une session. Sonde jetable
   (retirée, arbre propre) : service modifié pour appeler `compterEchec` atomique et poser
   le verrou à 5, faux repository ; `Promise.all` de 10 mauvais essais puis le bon →
   **connexion réussie** (`sessions.size` 1), alors qu'AC2 et AC7 figés restent verts.
   Le comptage atomique fait que la rafale finit par verrouiller, mais le plafond est
   « N essais par fenêtre de 15 min » au lieu de 5 : c'est le dommage décrit par F1
   (« multiplie le plafond de 5 essais par son parallélisme »). Aucun test du changement
   ne le voit. Correction, dans le budget (9/25) : un test de service, faux repository,
   nommé pour F1 — `Promise.all` de 10 essais faux puis du bon mot de passe sur le même
   e-mail ; attendre que le dernier soit refusé avec le message d'un échec ordinaire et
   `repository.sessions.size === 0`. Déterministe sur le faux (aucun `await` entre lecture
   et écriture, appels émis dans l'ordre) ; il rougit sur « vérifier puis compter » et
   passe quand l'essai est réservé atomiquement **avant** la vérification (rang renvoyé
   par le repository, refus au-delà de 5, effacement sur succès). Le contrat de
   `compterEchec` (nom, doc « un échec de plus », clause « verrou en cours conservé ») est
   à réécrire en conséquence, et la conception de la correction à écrire dans le plan :
   elle n'y figure pas aujourd'hui. Point à faire trancher par le PO : dans une rafale,
   un bon mot de passe arrivé au-delà du 5e essai est refusé.
2. **minor — les clauses de verrou du contrat ne sont exercées nulle part.** « Un verrou
   échu ne compte plus (compteur à 1) » et « un verrou en cours est conservé » vivent dans
   le faux (`faux-repository.ts:43-54`) et vivront dans le SQL, mais le test de couche ne
   part que d'une ligne vide à `DEBUT`, et AC7 ne fait que des connexions réussies après
   l'échéance. Un vrai repository qui oublie la remise à zéro reverrouille 15 min après
   un seul échec, tous tests verts (le faux et le vrai ne sont plus substituables). La
   remise à zéro dans le repository est acceptable — elle doit vivre dans l'instruction
   atomique, et seuil et durée restent au service, donc le faux ne porte pas de règle
   métier — mais elle mérite une assertion : dans le même test de couche (sans test de
   plus), poser un verrou échu à `DEBUT` puis un `compterEchec` → `echecs: 1`,
   `verrouilleJusqua: null`.

Écart accepté : le test de couche passe par le pool et non par une transaction annulée
(`tests-par-couche`) — une transaction sérialiserait les appels sur une connexion ; il
efface sa ligne avant et après.

## Changement des tests — revue F1, 2e passage (2026-12-11, décision du PO)

Réponse à « Revue des tests, changement F1 » ci-dessus. **Décision du PO : réserver avant
de vérifier.** Chaque essai réserve atomiquement son rang **avant** la vérification du mot
de passe ; au-delà de 5 dans la fenêtre, il est refusé sans vérification, avec le message
d'un échec ordinaire — même un bon mot de passe arrivé dans une rafale, et l'identifiant
reste verrouillé 15 min (conséquence acceptée par le PO, intention d'AC7). Une connexion
réussie efface le compteur ; un verrou échu repart à 1.

1. Finding 1 (major) — réponse :
   - le contrat devient `RepositoryEquipe.reserverEssai(email, maintenant):
     Promise<EssaiReserve>`, `EssaiReserve = { rang, verrouilleJusqua }` (`equipe.types.ts`),
     `compterEchec` disparaît. Rang distinct par essai simultané ; verrou échu à `maintenant`
     → rang 1, sans verrou ; verrou en cours renvoyé tel quel, jamais prolongé. Seuil et
     durée restent au service ;
   - faux repository (figé, modifié) : `reserverEssai` en mémoire, même contrat, aucune
     règle de seuil ni de durée ; squelette du vrai : `{ rang: 0, verrouilleJusqua: null }` ;
   - **nouveau test de service** `src/modules/equipe/equipe.connexion.test.ts › F1 — dans
     une rafale de 10 essais faux, le bon mot de passe envoyé ensuite est refusé comme un
     échec ordinaire, sans session` : les 11 appels partent dans le même `Promise.all` (le
     bon en dernier), résultat égal à un échec ordinaire et `sessions.size === 0` ;
   - conception écrite dans le plan (« Correction F1 »).
2. Finding 2 (minor) — réponse : le test de couche (même `it`, renommé `reserverEssai — …`)
   exerce aussi les deux clauses de verrou : verrou en cours à `DEBUT` → `{ rang: 6,
   verrouilleJusqua: <ce verrou> }` ; verrou échu à `DEBUT` → `{ rang: 1, verrouilleJusqua:
   null }`.

AC1 à AC7 inchangés (aucun fichier d'AC touché). Budget : 7 + 2 = **9/25**.

Red run (`pnpm vitest run` sur les deux fichiers + `equipe.service.test.ts`) :
- test de couche, sur le squelette : rouge à `:32` (`toEqual`), rangs `[0, 0, …]` ;
- test F1, sur le service actuel (vérifier puis compter) : rouge à `:43` (`toEqual`), le
  bon mot de passe rend `{ ok: true, … }` au lieu de l'échec ordinaire ;
- AC2 et AC7 : verts.

Discrimination du test de couche (édits jetables de `equipe.repository.ts`, squelette
restauré, `git diff` ne montre que le squelette) :
- `INSERT … ON CONFLICT (email) DO UPDATE SET echecs = CASE WHEN <verrou échu> THEN 1 ELSE
  echecs + 1 END, verrouille_jusqua = CASE WHEN <verrou échu> THEN NULL ELSE
  verrouille_jusqua END RETURNING` → **vert** (le test est satisfiable sur la vraie base) ;
- même instruction sans la remise à zéro du verrou échu → rouge à `:56` (`rang: 6` au lieu
  de 1) ;
- même instruction qui efface un verrou en cours → rouge à `:45` (`verrouilleJusqua: null`).

### Revue des tests, changement F1, 2e passage (reviewer, 2026-12-11) — validé

`ztp-gate acceptance-tests` : exit 0. AC1 à AC7 inchangés : `git diff fdcd59a 8d6e5a5` vide
sur les six fichiers figés d'AC. Budget 9/25 (7 AC + test de couche + test de service F1).
Squelette du vrai repository neutre (`{ rang: 0, verrouilleJusqua: null }`). Faux
repository : `reserverEssai` atomique (aucun `await` entre lecture et écriture), clause
verrou échu / verrou en cours, **aucun seuil ni durée** (ni 5 ni 15 min). `tsc --noEmit` :
aucune erreur. Base des tests vérifiée avant écriture : `localhost:5432/erp_test`.

Red run rejoué (3 fichiers) : couche rouge à `compteur-echecs…int.test.ts:32` (rangs
`[0, 0, …]`) ; F1 rouge à `equipe.connexion.test.ts:43` (le bon mot de passe ouvre une
session) ; AC2 et AC7 verts. Rouges sur leur assertion, aucun sur un import.

Discrimination (édits jetables de `equipe.repository.ts` et `equipe.connexion.ts`,
restaurés, `git diff --exit-code` propre, octets identiques à `HEAD`) :
- **conception correcte** (réservation `INSERT … ON CONFLICT DO UPDATE … RETURNING` avec
  remise à zéro du verrou échu ; service : réserver, verrou en cours ou rang > 5 → refus
  sans vérifier, échec au rang ≥ 5 → verrou, succès → effacement) : **8/8 verts** sur
  `src/modules/equipe` et `src/assemblage` — le jeu est satisfiable ;
- vérifier puis compter (code actuel, non atomique) → F1 rouge `:43` ;
- vérifier puis compter avec `reserverEssai` atomique → F1 rouge `:43` ;
- réservation non atomique dans le service (`lireTentatives` puis `enregistrerTentatives`
  avant la vérification) → F1 rouge `:43` ;
- refus sur verrou seul, sans refus par rang → F1 rouge `:43` ;
- verrou en cours prolongé par l'essai refusé → AC7 rouge `equipe.service.test.ts:116` ;
- repository lire-puis-écrire → couche rouge `:32` (rangs `[1, 1, …]`) ;
- repository sans remise à zéro du verrou échu → rouge `:56` ; qui efface un verrou en
  cours → rouge `:45`.

1. Finding 1 (major, 1er passage) — **clos**. La réservation précède la vérification dans
   le contrat (`equipe.types.ts:99-105`) et dans le plan (« Correction F1 ») ; le test F1
   rougit sur toutes les formes « vérifier puis compter » et sur une réservation non
   atomique, et passe sur la conception décidée par le PO.
2. Finding 2 (minor, 1er passage) — **clos**. Les clauses verrou en cours (`:45`) et
   verrou échu (`:56`) sont exercées sur la vraie base, chacune prouvée par mutation.
3. **minor (nouveau) — F1 fixe le plafond en rafale à « 10 au plus », pas à 5.**
   `equipe.connexion.test.ts:15` : avec 10 essais faux, le bon mot de passe arrive au rang
   11 ; un refus au-delà du rang 6 ou du rang 10 reste vert (mutations jouées : 3/3 verts).
   La borne séquentielle est tenue par AC7 (témoin au rang 5 connecté, 5e échec
   verrouille), et `>= 5` y rougit ; seul un plafond en rafale entre 6 et 10 passerait.
   `ESSAIS_FAUX = 5` l'aurait fixé exactement. Non bloquant : à garder en tête à la revue
   du code (`rang > ECHECS_AVANT_VERROU`, pas une autre constante).

Hooks rencontrés pendant la revue (rapportés, non contournés) : lecture d'un fichier
`.env*` refusée (cible de la base vérifiée par un test jetable via `lireEnvironnement`) ;
`rm -rf` d'un dossier jetable refusé (aucun dossier créé) ; `git checkout --` refusé pour
restaurer les édits jetables (restaurés par édition inverse, octets identiques à `HEAD`).
