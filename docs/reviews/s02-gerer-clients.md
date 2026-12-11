# Review — Story s02-gerer-clients

> Fresh-context review. Each issue classified: critical / major / minor.
> Diff reviewed: `git diff dev...feature/s02-gerer-clients` (2f75123 tests figés + bc438db story), revue initiale.

Review status: complete
Reviewed head: bc438db
Review scope: story

## Fix history

| Attempt | Trigger | Before | After | Status | Duration / evidence |
| --- | --- | --- | --- | --- | --- |

Critical fixes used: 0 / 2
Major fixes used: 0 / 1
Fix action: none

### Décision du PO sur les constats (2026-12-11)
- Avec `Fix level: major` et 0 / 1 correction majeure utilisée, la règle mécanique donnerait
  `major` pour F1. **Le PO choisit de livrer** : F1 (conflit des deux specs e2e qui installent
  chacune une entreprise) est corrigé par un `/ztp-chore` juste après le ship de s02. Le ship
  de s02 n'en dépend pas (`E2E scope: story`) et le dépôt n'a pas de CI.
- F2 à F5 (mineurs) restent ouverts et livrés tels quels ; un mineur seul ne déclenche
  aucune correction.

### Décision du PO consignée (2026-12-11)
- **F1** (conflit de la suite e2e) : **non corrigé dans s02** ; il fait l'objet d'un `/ztp-chore`
  lancé juste après le ship de s02. Le constat reste ouvert ici, jugé sur les faits.

## Plan compliance
- [x] Le code fait ce que le plan demande, rien de plus — tâches 1 à 10 présentes : `core/resultat.ts`,
  `core/recherche.ts` (+ tableau de cas), `entreprises` déplacée à l'identique (`instant("cree_le")` =
  `timestamp(withTimezone, mode date)`, même définition), schéma `clients` et migration 0001 (création de
  `clients`, sa FK cascade, ses 3 index — rien sur `entreprises`), module complet, assemblage, 3 écrans +
  actions + lien d'accueil, ancres de règles, `docs/architecture.md`, relevé. ADR 019 et 020 ajoutés par le plan.
- [x] Interdits vérifiés un par un : aucun test de s01 modifié (`git diff dev...HEAD --name-only -- 'src/**/*.test.ts' ':!src/modules/clients-chantiers' ':!src/core/recherche.test.ts'` vide) ;
  `drizzle/` = fichiers générés seulement (SQL relu, journal 0000→0001) ; `package.json`, `pnpm-lock.yaml`,
  `biome.json`, `.dependency-cruiser.cjs`, `.husky/`, `*.config.*` inchangés (`git diff --name-only` vide) ;
  aucun `entrepriseId` dans `src/app/` (grep vide) ; aucun style ; ni suppression ni chantier.

Écarts annoncés par l'implémenteur, jugés :
1. Migration dans le commit de la story — demandé par la tâche 4 du plan validé ; contraire à la
   convention `AGENTS.local.md` « la migration à part » → F4 (minor), accepté par le plan.
2. Tri `nom_recherche`, puis `nom`, puis `id` — ordre déterministe, conforme à « triée par nom » ;
   test de pagination vert. Accepté.
3. Doublon d'e-mail par code `23505` + contrainte `clients_entreprise_email_idx`, y compris
   `DrizzleQueryError.cause` ; écriture dans `db.transaction` — vérifié dans
   `node_modules/drizzle-orm/errors.js:10-19` (`cause` posée) et `node-postgres/session.js:180-222`
   (transaction de premier niveau et point de sauvegarde imbriqué relancent tous deux l'erreur après
   rollback) ; `constraint` existe sur l'erreur de `pg-protocol`. Accepté.
4. `z.guid()` sur les identifiants, `.catch` sur `q`/`page` — `z.guid` existe en Zod 4.6 ;
   `?page=abc`, tableau ou `Infinity` → page 1, `q` tableau → `""`. Accepté.
5. Formulaire qui réaffiche la saisie — prouvé par la capture `03-formulaire-erreurs.png` (ville « Lyon » et
   e-mail gardés après refus). Accepté.
6. Ancre de `securite/entrees-et-sorties.md` non touchée — conforme à la liste de la tâche 8, mais l'ancre
   promet toujours « ancre de code posée par s02 » → F3 (minor).

## Anti-hallucination
- [x] Aucune API inventée : ouverts et vérifiés — `next/form` (`node_modules/next/form.js`), `PageProps`
  (`.next/types/routes.d.ts:41`, `next typegen`), `exigerSession`, `creerBase`/`Base`/`Transaction`,
  `dansUneTransactionAnnulee`, `creerRepositoryEquipe().installer`, `like`/`and`/`asc` de drizzle-orm,
  `uniqueIndex`, `z.guid`, `z.email`, `DrizzleQueryError.cause`.
- [x] Pas de valeur plausible mais fausse : échappement `LIKE` par `\` (échappement par défaut de PostgreSQL,
  prouvé par AC4 `%`/`_`) ; offset `(page-1)*50` borné par `int()` (entiers sûrs) ; e-mail en minuscules avant
  l'unicité ; texte facultatif vide → `null`.
- [x] Le code fait ce qu'il dit — sauf le message d'une page hors limites (F2, minor).

## Rules compliance
- [x] Conventions du dépôt suivies (structure de module, `server-only`, assemblage, nommage français), sauf F4.
- [x] `docs/review-rules.md` absent : aucune règle de revue appliquée.
- [x] Aucun ADR contredit : 019 (entreprises et résultat dans `core`, `equipe/index.ts` réexporte encore les
  types) et 020 (colonne normalisée, `LIKE` paramétré) respectés ; 017 (sans style) respecté.
- [x] Seuls les outils du profil : Playwright (e2e), Chromium (`UI check`).
- [x] Design system : sans objet (ADR 017, pas de phase design pour s02).
- [x] Règles de zone : `cloisonnement-et-roles` (chaque requête filtrée par l'entreprise de la session,
  `exigerSession()` dans chaque page et action), `base-et-performance` (liste paginée, index entreprise),
  `validation-et-erreurs`, `entrees-et-sorties` (Zod avant tout repository, aucun SQL concaténé),
  `formulaires-accessibles` (labels, `aria-describedby`, `role="alert"`, `required`).

## Tests
- [x] `docs/verif/` ne contient que des `.md` (`find docs/verif -mindepth 1 \( -type d -o ! -name '*.md' \)` : vide).
- [x] Relevé : `ztp-gate` absent du poste → contrôle à la main. `Tree: b92b99b…` = `git rev-parse HEAD^{tree}`
  (b92b99b05fd768b5e28e830814da8f34a6a1b74f) et `git diff --quiet <Tree> HEAD -- . ':(exclude)docs'` → 0 ;
  `Verification status: complete`, codes 0 : `pnpm test` (22 passés), `pnpm typecheck`, `pnpm verifier`.
  **Pris comme preuve, non relancés** (`Verification mode: record`). « Not proven here » lu : e2e AC1, build,
  Biome des fichiers indexés.
- [x] Gel : `ztp-gate tests-frozen` indisponible → commit `test(s02-gerer-clients): acceptance tests` =
  2f75123 ; `git diff --quiet 2f75123 HEAD -- <5 fichiers figés de docs/tests>` → 0. Seule évolution de
  `docs/tests/s02-gerer-clients.md` depuis : le verdict du mode tests.
- [x] Un test par critère, nommé par son id (AC1 e2e, AC2 service, AC3 et AC4 repository) ; 2 tests de couche
  + 1 tableau de cas : 7/25. Aucune des six formes creuses : AC3 crée un témoin B à e-mail distinct (pas de
  refus d'unicité qui masquerait la clause), le faux repository ne joue aucune règle du service.
- [x] Spot check (`pnpm vitest run` sur les fichiers du module) :
  (a) clause `entreprise_id` retirée de `deLEntreprise` (`lire`, `modifier`) → **1 rouge** (AC3, `:80`
  « expected true to be false ») ; (b) filtre entreprise retiré de `lister` → **3 rouges** (AC3, AC4, e-mail en
  double), tous sur assertion. Restauré à chaque fois, `git diff --exit-code` propre.
- [x] Aucun test rendu redondant ; aucun test de composant. Spec e2e : un scénario, effet relu après
  rechargement et dans la fiche, sélecteurs `data-testid`.

## Regressions
- [x] `equipe` : seuls les imports changent (résultat et `entreprises` depuis `core`) ; `SAISIE_INVALIDE`,
  `erreurDeSaisie`, `entreprises` n'ont plus d'autre importateur (grep `src scripts e2e`) ; tests de s01 verts
  et inchangés (relevé) ; `db:generate` avant la tâche 4 : « No schema changes ».
- [ ] Suite e2e complète : régression de l'outillage de test → F1 (major, reporté par le PO).

## Findings
- **F1 — major — `e2e/clients.spec.ts:27-35` avec `e2e/connexion.spec.ts:22-38`** — ouvert, reporté.
  Les deux specs installent chacun une entreprise dans `beforeAll` sur `erp_e2e` ; `scripts/installer.ts` refuse
  dès qu'une entreprise existe. `pnpm test:e2e` en entier après `Sandbox reset` (`fullyParallel: true`)
  échoue donc à coup sûr, alors qu'il passait avant s02. Sans effet sur le ship de s02 (`E2E scope: story`,
  aucune CI dans le dépôt). Décision du PO (2026-12-11) : traité par un `/ztp-chore` juste après le ship.
- **F2 — minor — `src/app/clients/page.tsx:149-151`** — ouvert. Une page au-delà de la dernière (`?page=99`)
  affiche « Aucun client pour l'instant. » alors que l'entreprise a des clients. URL saisie à la main
  seulement ; message trompeur, rien de cassé.
- **F3 — minor — `.claude/rules/securite/entrees-et-sorties.md:19`** — ouvert. L'ancre dit toujours
  « ancre de code posée par s02 » alors que s02 pose le code (`src/core/recherche.ts` `motifLike`, validation
  Zod avant repository). Oubli de la liste de la tâche 8 du plan, pas une dérive de l'implémenteur.
- **F4 — minor — commit bc438db (`drizzle/0001_rich_silverclaw.sql`)** — ouvert. La migration est dans le
  commit de la story, contre la convention `AGENTS.local.md` (« commit séparé », « la migration à part »).
  Voulu par la tâche 4 du plan validé ; le squash au merge en fait de toute façon un seul commit sur `dev`.
- **F5 — minor — `src/modules/clients-chantiers/clients-chantiers.service.test.ts:5`** — ouvert, repris du
  mode tests. `Resultat` importé de `@/modules/equipe` dans un test figé, alors qu'ADR 019 le place dans
  `core`. Type seul ; valide tant qu'`equipe/index.ts` le réexporte (c'est le cas).

## Not verified
- **E2E AC1** (`e2e/clients.spec.ts`) : non lancé ici, au ship (`E2E stage: ship`), seul, après
  `Sandbox reset`, séquence dans `docs/tests/s02-gerer-clients.md`.
- **Build de production** (`pnpm build`) : non lancé, au ship (`Build stage: ship-if-route` ; trois routes
  ajoutées).
- **Écrans** : non rouverts par cette revue ; jugés sur les captures de l'implémenteur
  (`.ztp/evidence/s02-gerer-clients/`, 03 et 05 regardées). Geste humain : ouvrir `/clients`, créer un client
  avec un e-mail déjà pris en majuscules, rechercher « benoit », modifier une ville, tester `?page=99` (F2).
- **Doublon d'e-mail à la modification** sur la vraie base : non testé ; même chemin `ecrire` que la création
  (testée), vérifié par lecture.
- **Liaison `modifierClient.bind(null, id)`** : un `id` falsifié côté navigateur reste cloisonné par
  l'entreprise de la session (prouvé par AC3 et le spot check) ; non testé par une requête forgée.
- **Lint, format, frontières, duplication** : pris tels que rapportés (`pnpm verifier` code 0 dans le relevé).

## Verdict
Max severity: major
Ship allowed: yes
