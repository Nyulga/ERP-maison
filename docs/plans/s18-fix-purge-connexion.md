---
validated: yes
---
# Plan — Story s18-fix-purge-connexion

Branch: `feature/s18-fix-purge-connexion`
Research: `docs/research/s18-fix-purge-connexion.md` — read it first; this plan does not repeat it.
Work source: `docs/tickets/s18-fix-purge-connexion.md` (issue #6).

## Target story
Défaut F5 de s01 (issue #6), avec les décisions du PO du 2026-12-11. Complexité 3, piste
`full` (migration). Aucun écran, aucune dépendance.
- AC1 — Après une connexion réussie, les sessions expirées de l'entreprise du membre n'existent
  plus ; ses sessions valides et celles d'une autre entreprise restent.
- AC2 — Après une connexion réussie, les tentatives sans verrou en cours dont le dernier essai
  date de plus de 15 min n'existent plus ; celles d'un verrou en cours ou d'un essai récent
  restent.
- AC3 — Des échecs séparés de plus de 15 min ne s'additionnent pas : 4 échecs, puis 15 min + 1 s,
  puis 1 échec, et le bon mot de passe est accepté.

| Décision | Choix |
|---|---|
| Moment de la purge | à chaque connexion réussie, **avant** d'ouvrir la nouvelle session (décision du PO) |
| Sessions purgées | `expire_le <= maintenant`, **dans l'entreprise du membre** seulement (cloisonnement) |
| Tentatives purgées | instance entière (la table n'a pas d'entreprise, par construction) : `verrouille_jusqua <= maintenant` **ou** (`verrouille_jusqua IS NULL` **et** `dernier_essai <= maintenant − 15 min`) |
| Fenêtre du compteur | 15 min, la durée du verrou (`DUREE_VERROU_MS`, une seule constante) ; jamais sous un verrou en cours (décision du PO) |
| Colonne | `dernier_essai timestamptz NOT NULL DEFAULT now()` sur `tentatives_connexion`, écrite à chaque essai |
| Contrat | `purgerApresConnexion(entrepriseId, maintenant, fenetreMs)` sur `RepositoryEquipe` ; seuils calculés par le service, jamais par le repository |
| Panne pendant la purge | exception (panne de base), comme toute écriture ; pas de refus métier |

## Tasks (ordered)
1. [x] **Tests d'acceptation** d'abord (tableau ci-dessous), rouges sur leur assertion, commit
   `test(s18-fix-purge-connexion): acceptance tests`, figés. Ce commit reprend le faux
   repository `equipe` (méthode `purgerApresConnexion`, fenêtre dans `reserverEssai`, même
   contrat que le vrai) et, si la colonne l'exige, la préparation `poserTentatives` du test de
   couche ; aucune assertion de s01 ou s17 affaiblie. Squelettes neutres pour compiler.
   **Amendement du PO (2026-12-11, revue des tests, constat 3)** : la fenêtre est un paramètre
   **obligatoire** de `reserverEssai` ; les 9 appels de `compteur-echecs.repository.int.test.ts`
   (test figé de s01/s17) la reçoivent (`DUREE_VERROU_MS`), sans changer aucun résultat attendu,
   pour que le test d'atomicité exerce le mode de production.
2. [x] **Schéma et migration** : colonne `dernier_essai` ; `pnpm db:generate` ; SQL relu :
   **seulement** `ALTER TABLE tentatives_connexion ADD COLUMN dernier_essai …` ; `pnpm db:migrate`
   sur `erp` et `erp_test`.
3. [x] **Repository** : `reserverEssai` écrit `dernier_essai = maintenant` et remet le rang à 1
   aussi quand `verrouille_jusqua IS NULL AND dernier_essai <= maintenant − fenêtre` (toujours une
   seule instruction) ; `purgerApresConnexion` : deux `DELETE` paramétrés dans **une**
   transaction.
4. [x] **Service** (`equipe.connexion.ts`) : au succès, `purgerApresConnexion(membre.entrepriseId,
   maintenant, DUREE_VERROU_MS)` puis `effacerTentatives` puis `ouvrirSession` ;
   `reserverEssai` reçoit la fenêtre.
5. [x] **Docs** : ADR 022 (fenêtre de 15 min et purge à la connexion, complète l'ADR 018 §5 et
   l'ADR 021) ; `strategie.md` (lignes des règles touchées) ; `docs/architecture.md` (colonne).
6. [x] **Vérifications de fin** : `pnpm test`, `pnpm typecheck`, `pnpm verifier`, une fois ;
   relevé `docs/verif/s18-fix-purge-connexion.md`.

## Run interdicts
- Aucune assertion de s01, s17 ou s02 supprimée ni affaiblie ; `equipe.service.test.ts`,
  `equipe.connexion.test.ts`, `equipe.verrou.test.ts`, `equipe.repository.int.test.ts`,
  `session-cloisonnee.repository.int.test.ts` inchangés (`git diff dev` vide).
- `drizzle/` : seulement les fichiers de `pnpm db:generate`, aucune édition à la main ; jamais
  `drizzle-kit push`. ADR 018 et 021 inchangés.
- Aucune session d'une autre entreprise supprimée ; jamais un verrou en cours effacé ni remis à
  zéro.
- Aucune dépendance, aucun fichier protégé, aucun écran.

## The point everything turns on
**Les deux conditions de temps, écrites en SQL, sous verrou en cours.** Trois endroits où ça
peut lâcher : (1) la remise à 1 de `reserverEssai` qui s'appliquerait sous un verrou en cours —
s01 AC7 et s17 AC1 doivent rester verts ; (2) la purge des tentatives qui effacerait une ligne
verrouillée — AC2 garde une ligne à verrou en cours ; (3) la purge des sessions sans clause
d'entreprise — AC1 garde une session expirée d'une autre entreprise.

## Files touched
`src/modules/equipe/{equipe.schema,equipe.repository,equipe.types,equipe.connexion}.ts`,
`src/modules/equipe/test/faux-repository.ts`, `src/modules/equipe/compteur-echecs.repository.int.test.ts`
(préparation seulement, si nécessaire), `src/modules/equipe/purge.repository.int.test.ts` et
`src/modules/equipe/fenetre-echecs.test.ts` (nouveaux), `drizzle/0002_*` (généré),
`docs/decisions/022-*.md`, `docs/tests/s18-fix-purge-connexion.md`, `.claude/rules/tests/strategie.md`,
`docs/architecture.md`, et les docs de s18.

## Acceptance tests

| Criterion | Test (file › name) | Layer |
|---|---|---|
| AC1 | `src/modules/equipe/purge.repository.int.test.ts › AC1 — une connexion réussie purge les sessions expirées de l'entreprise, et elles seules` | repository + service, vraie base |
| AC2 | `src/modules/equipe/purge.repository.int.test.ts › AC2 — une connexion réussie purge les tentatives périmées, jamais un verrou en cours ni un essai récent` | repository + service, vraie base |
| AC3 | `src/modules/equipe/fenetre-echecs.test.ts › AC3 — des échecs séparés de plus de 15 min ne s'additionnent pas` | service, faux repository |

Test de couche, hors critère (1) :
- `compteur-echecs.repository.int.test.ts` ou `purge.repository.int.test.ts › reserverEssai — un dernier essai vieux de plus de 15 min repart à 1, jamais sous un verrou en cours` — seule la vraie base prouve le `CASE` SQL.

Total : 4 tests sur un budget de 25.

## Test strategy
- AC1 et AC2 passent par le service sur le vrai repository (nom en `.repository.int.test.ts`,
  exigé par `module-sans-infrastructure`), dans une transaction annulée : seule la vraie base
  prouve les conditions SQL de la purge et son cloisonnement.
- AC3 au service, faux repository, horloge injectée : la règle de fenêtre vue de l'extérieur.
- Non-régression : s01 (AC2, AC7, F1), s17 (AC1), les tests de couche existants, inchangés et
  verts.
- Pas d'E2E (aucun écran ni parcours changé), pas de build (aucune route).

## Definition of Done
- AC1 à AC3 et le test de couche verts ; migration générée relue (une colonne, rien d'autre).
- `pnpm test`, `pnpm typecheck`, `pnpm verifier` en code 0 dans le relevé.
- Revue passée (`Ship allowed: yes`) ; issue #6 fermée après la fusion sur `dev`.
