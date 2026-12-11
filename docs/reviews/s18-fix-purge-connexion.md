# Review — Story s18-fix-purge-connexion

> Fresh-context review. Each issue classified: critical / major / minor.
> Diff reviewed: `git diff dev...feature/s18-fix-purge-connexion` (dev `eb114f9` → `41c8f88` ; commits de tests `24b3213`, `abb5d7d`, commit de la story `41c8f88`).

Review status: complete
Reviewed head: 41c8f88daa2cdedcfb84775b9e1b9dde12642e13
Review scope: story

## Fix history

| Attempt | Trigger | Before | After | Status | Duration / evidence |
| --- | --- | --- | --- | --- | --- |

Critical fixes used: 0 / 2
Major fixes used: 0 / 1
Fix action: none

## Plan compliance
- [x] Le code fait ce que le plan demande, rien de plus. Tâche 2 : colonne `dernier_essai` (`equipe.schema.ts:83`), migration générée. Tâche 3 : `reserverEssai` écrit `dernier_essai = maintenant` à l'insertion et dans le `SET` (`equipe.repository.ts:70,77`), remet le rang à 1 sur `verrouEchu OR (verrou IS NULL AND dernier_essai <= seuil)` en une seule instruction (`:63,75`) ; `purgerApresConnexion` = deux `DELETE` paramétrés dans une transaction (`:116-140`). Tâche 4 : `reserverEssai(email, maintenant, DUREE_VERROU_MS)` (`equipe.connexion.ts:141-145`), puis au succès `purgerApresConnexion(membre.entrepriseId, maintenant, DUREE_VERROU_MS)` → `effacerTentatives` → `ouvrirSession` (`:166-172`). Tâche 5 : ADR 022, `strategie.md` (lignes 5, 6, 6 bis), `architecture.md` (colonne). Tâche 6 : relevé présent. Aucun fichier hors de « Files touched ».
  Note (pas un constat) : le tableau du plan dit « seuils calculés par le service, jamais par le repository », mais la signature du même plan passe `fenetreMs` ; le repository calcule donc `maintenant − fenetreMs`. L'ADR 022 dit plus justement « la durée reste au service » : le code suit la signature et l'ADR.
- [x] Interdits respectés, un par un :
  - fichiers de s01/s02/s17 inchangés : `git diff --quiet dev HEAD --` sur `equipe.service.test.ts`, `equipe.connexion.test.ts`, `equipe.verrou.test.ts`, `equipe.repository.int.test.ts`, `session-cloisonnee.repository.int.test.ts`, `test/fabriques.ts` → exit 0 ; `compteur-echecs` modifié seulement dans `abb5d7d` (amendement du PO, 9 appels, vérifié par le relecteur des tests) ;
  - `drizzle/` : seulement des fichiers générés (voir « Migration » ci-dessous) ; ADR 018 et 021 absents du diff ;
  - aucune session d'une autre entreprise supprimée, aucun verrou en cours effacé ni remis à 1 : prouvé par neutralisation (M1, M4, M7) ;
  - aucune dépendance (`package.json`, lockfile hors diff), aucun écran, aucune route.

### Migration
- `drizzle/0002_milky_odin.sql` : une seule instruction, `ALTER TABLE "tentatives_connexion" ADD COLUMN "dernier_essai" timestamp with time zone DEFAULT now() NOT NULL;`.
- `diff drizzle/meta/0001_snapshot.json drizzle/meta/0002_snapshot.json` : seulement `id`/`prevId` (chaîne `0903693e…` → `150f8ee7…`, `prevId` = id de 0001) et la colonne `dernier_essai` ; `_journal.json` : entrée `idx 2`, `version 7`, `tag 0002_milky_odin`, `when` cohérent avec la date du jour. `pnpm exec drizzle-kit check` → « Everything's fine ». Forme et chaîne d'identifiants typiques de `drizzle-kit generate` ; je n'ai pas rejoué la génération (elle écrit des fichiers).
- Colonne ajoutée avec défaut : compatible avec le code de `dev` qui n'écrit pas la colonne (les autres worktrees sur `erp` migrée ne cassent pas).

## Anti-hallucination
- [x] Aucune API inventée. Ouverts : `lte`, `or`, `isNull`, `and`, `eq`, `sql` (drizzle-orm, déjà utilisés dans le module) ; `db.transaction` sur `ExecuteurEquipe = Base | Transaction` (`equipe.repository.ts:26`, même usage que `installer`, `:202`) ; `tentativesConnexion.dernierEssai` (`equipe.schema.ts:83`, type `instant` = `timestamp(withTimezone, mode: "date")`) ; `sessions.entrepriseId`, `sessions.expireLe` (`equipe.schema.ts:65`) ; `membre.entrepriseId` (`MembreAuthentifiable`) ; `DUREE_VERROU_MS` (`equipe.connexion.ts:38`) ; `RepositoryEquipe.reserverEssai`/`purgerApresConnexion` (`equipe.types.ts:105-120`), implémentés par le vrai et le faux.
- [x] Pas de valeur plausible mais fausse : les bornes `<=` (verrou échu, essai périmé, session expirée) sont celles de l'ADR 022 §2 et de la convention existante du verrou échu. Le ticket dit « plus de 15 min » ; l'écart n'existe qu'à la milliseconde exacte, et l'ADR acceptée tranche pour `<=`. Les tests visent ±1 s, pas l'égalité : sans conséquence.
- [x] Le code fait ce qu'il dit. Points demandés par le relecteur des tests :
  - `Number.POSITIVE_INFINITY` / `Infinity` : `grep -rn` sur `src/` → aucun résultat ;
  - la purge précède `ouvrirSession` (`equipe.connexion.ts:166` puis `:172`), et la session neuve expire à `maintenant + 8 h`, hors de toute clause `expire_le <= maintenant` ;
  - une panne pendant la purge est une exception : aucun `try/catch` dans `seConnecter` ni dans `purgerApresConnexion` ; l'action `src/app/connexion/actions.ts` la laisse remonter (pas de `Resultat` métier).
- Concurrence, raisonnée (non exercée) : le `DELETE` des tentatives tourne en READ COMMITTED ; une ligne mise à jour entre-temps par un `reserverEssai` est réévaluée sur sa nouvelle version (dernier essai récent → gardée). Supprimer une ligne périmée ou au verrou échu équivaut à la remise à 1 que ferait l'essai suivant : aucun contournement du verrou.

## Rules compliance
- [x] Conventions du dépôt : messages et commentaires en français ; un commit de story après les commits de tests ; `pnpm verifier` (Biome, depcruise, jscpd) pris dans le relevé, exit 0.
- [x] `docs/review-rules.md` absent : aucune règle de revue appliquée.
- [x] Aucune ADR contredite : ADR 018/021 inchangées et respectées (verrou jamais prolongé ni effacé, s17 AC1 vert) ; ADR 022 suivie point par point ; règle `cloisonnement-et-roles` (purge des sessions limitée à l'entreprise du membre).
- [x] Outils : seulement ceux du profil (`vitest` via `Test focused`) ; aucun E2E ni navigateur lancé.
- [x] Design system : sans objet (aucun écran dans le diff).

## Tests
- [x] `docs/verif/` ne contient que `s18-fix-purge-connexion.md` (`find docs/verif -mindepth 1 \( -type d -o ! -name '*.md' \)` → rien).
- [x] Relevé vérifié à la main (`ztp-gate` absent) : `Tree: a14269a0…` ; `git rev-parse HEAD^{tree}` = `a14269a0c9fdae1c4302e86053e8aaff3b9e9dc2` ; `git diff --quiet a14269a0… HEAD -- . ':(exclude)docs'` → exit 0. `Verification status: complete`, codes de sortie 0 : `pnpm test` (29 tests, 14 fichiers), `pnpm typecheck`, `pnpm verifier`. `Verification mode: record` → suite complète et type check **pris du relevé, non relancés**. Son « Not proven here » (E2E, build, pas d'écran) est repris plus bas.
- [x] Gel tenu (à la main) : `git log -1 --format=%H --fixed-strings --grep='test(s18-fix-purge-connexion): acceptance tests'` → `abb5d7d` ; `git diff --quiet abb5d7d HEAD --` sur les dix fichiers figés de `docs/tests/s18-fix-purge-connexion.md` → exit 0.
- [x] Un test par critère, nommé par son id : AC1, AC2 (`purge.repository.int.test.ts`), AC3 (`fenetre-echecs.test.ts`), plus le test de couche `reserverEssai — …` annoncé par le plan. 4 / 25 (`Test budget: 25`), aucun budget déclaré par le plan. Aucun test de composant.
- [x] Neutralisations, une à la fois sur `src/modules/equipe/equipe.repository.ts`, avec `pnpm vitest run src/modules/equipe/purge.repository.int.test.ts src/modules/equipe/compteur-echecs.repository.int.test.ts` sur `erp_test` migrée (référence : 5/5 verts) :
  - M1 — fenêtre appliquée sous verrou en cours (`verrou IS NULL` → `TRUE`) → **1 rouge** (couche : `rang 1` au lieu de 2) ;
  - M2 — fenêtre retirée du `CASE` → **1 rouge** (couche : `rang 3` au lieu de 1) ;
  - M3 — `dernierEssai` retiré du `SET` → **1 rouge** (couche : `expected 1 to be 3`) ;
  - M4 — purge des sessions sans clause d'entreprise → **1 rouge** (AC1, `b-expiree` effacée) ;
  - M5 — purge des sessions sans clause d'expiration → **1 rouge** (AC1, `a-valide` effacée) ;
  - M6 — purge des tentatives sans la branche « verrou échu » → **1 rouge** (AC2, 3 lignes au lieu de 2) ;
  - M7 — purge des tentatives sans `isNull(verrou)` → **1 rouge** (AC2, la ligne verrouillée effacée).
  Puis sur `equipe.connexion.ts` : appel `purgerApresConnexion` supprimé → **2 rouges** (AC1, AC2, avec `fenetre-echecs`) ; fenêtre du service à 10 min → **1 rouge** (AC3 ; `equipe.service`, `.verrou`, `.connexion` verts).
  Chaque fichier restauré depuis une copie, `git diff --exit-code` sur `equipe.repository.ts` et `equipe.connexion.ts` → exit 0, `git status --short` vide.
- [x] Aucun test rendu redondant par la story.

## Regressions
- [x] `reserverEssai` n'a qu'un appelant de production (`seConnecter`) ; `purgerApresConnexion` un seul (`seConnecter`). `TentativesConnexion.dernierEssai` n'est lu que par le faux. `lireTentatives` n'existe plus. s01 AC2/AC7/F1, s17 AC1 et les tests de couche existants verts dans le relevé (et `compteur-echecs` relancé ici : vert). `erp` / `erp_test` migrées en 0002 ; colonne avec défaut, sans effet sur le code de `dev`.

## F5 de s01 (`docs/reviews/s01-connexion-equipe.md:74`, sur `dev`)
**Clos sur le fond.** Les sessions expirées de l'entreprise du membre et les tentatives au verrou échu ou sorties de la fenêtre sont supprimées à chaque connexion réussie (AC1, AC2, prouvés et mordants, M4–M7). Limite assumée par l'ADR 022 (Consequences) : rien n'est purgé sans connexion réussie — les sessions d'une entreprise dont personne ne se reconnecte, et les tentatives d'e-mails essayés en boucle, attendent la connexion suivante. La croissance est désormais bornée par l'activité, plus « sans limite ». Le défaut annexe du ticket (échecs d'un mois sur l'autre additionnés) est corrigé (AC3, M2, M3).

## Findings
- m1 — minor — commit `41c8f88` (message) — « Closes #6. » contredit le plan (Definition of Done : « issue #6 fermée après la fusion sur `dev` », à la main). À ma connaissance, GitHub n'applique les mots-clés de fermeture qu'à l'arrivée sur la branche par défaut (`main`), pas sur `dev` : le mot-clé ne fermera rien à la fusion locale sur `dev`, et pourrait fermer l'issue bien plus tard, à la PR `dev → main`, si le message survit au squash. Point non vérifié sur GitHub. Sans effet sur le code ; à aligner dans le message de squash de `/ztp-ship` (retirer le mot-clé, ou acter qu'il vaut pour `main`) et fermer #6 à la main après la fusion sur `dev`, comme prévu — open.

## Not verified
- **Le SQL est prouvé sur `erp_test` seulement, jamais par HTTP.** Geste : sur le port 3018, base `erp` migrée, se connecter avec le bon mot de passe, puis lire `sessions` (plus aucune ligne de l'entreprise avec `expire_le <= now()`) et `tentatives_connexion` (plus de ligne au verrou échu ni au `dernier_essai` de plus de 15 min).
- **E2E non lancé** (`E2E stage: ship`, `E2E scope: story`, `E2E smoke: —`) : le diff n'ajoute ni ne modifie aucun spec sous `e2e/`, donc l'exécution de la story au ship n'a rien à rejouer. `erp_e2e` n'est pas migrée en 0002 : `Sandbox reset` (`pnpm exec tsx scripts/reinitialiser-base-e2e.ts`) vide puis applique `drizzle/` (`migrate`, `:48`) — un E2E lancé sans ce reset sur `erp_e2e` échouerait à la connexion (colonne absente).
- **Build de production non lancé** (`Build stage: ship-if-route`) : aucune route, manifeste ni configuration de paquet dans le diff (`src/app/`, `next.config.ts`, `package.json`, `Dockerfile` hors diff).
- **Concurrence de la purge** avec des `reserverEssai` simultanés : raisonnée (READ COMMITTED, réévaluation de la clause), jamais provoquée. Geste : 20 essais en échec simultanés sur un e-mail pendant qu'un autre membre se connecte, puis lire le rang et le verrou de cet e-mail.
- **Génération de la migration** non rejouée (elle écrit dans `drizzle/`) ; cohérence vérifiée par `drizzle-kit check` et par le diff des snapshots.
- **Décisions du PO sur l'issue #6** : le ticket dit qu'elles sont reportées en commentaire ; je n'ai pas lu l'issue sur GitHub.
- **Aucun écran** : `UI check` sans objet pour cette story.

## Verdict
Max severity: minor
Ship allowed: yes
