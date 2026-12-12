# Review — Story s22-fix-total-clients

> Revue en contexte neuf (`reviewer`, Opus). Chaque constat est classé critical / major / minor.
> Diff revu : `git diff dev...feature/s22-fix-total-clients`
> (0f123cda91701ac9e3bc3b7a3ad20544e44d2577..79d330a2731ce753a92dec93934ecb63ce7d368c)

Review status: complete
Reviewed head: 79d330a2731ce753a92dec93934ecb63ce7d368c
Review scope: story

## Fix history

| Attempt | Trigger | Before | After | Status | Duration / evidence |
| --- | --- | --- | --- | --- | --- |

Critical fixes used: 0 / 2
Major fixes used: 0 / 1
Fix action: none

## Plan compliance
- [x] Le code fait ce que le plan demande, rien de plus : tâches 1 à 5 présentes (T2 `total` et
  `taillePage` dans `PageDeClients`, une requête `count()` sur le même tableau `filtres`, faux
  repository aligné ; T3 `compteDe`, `resumeDe`, `pagesDe`, `numerosMontres` dans `liste.ts` ;
  T4 ellipse rendue par `PaginationEllipsis` ; T5 `docs/design-system.md`). `liste-clients.tsx`
  non touché, admis par le plan (« si besoin »).
- [x] Interdits respectés : taille de page 50 inchangée ; `e2e/` et tests figés intacts depuis
  `b99a0f9` ; le comptage garde `eq(clients.entrepriseId, …)` (`filtres[0]`), `entrepriseId`
  issu de `listerClients(contexte, …)` ; deux requêtes fixes, aucune boucle ; aucune migration ;
  testids `page-precedente` / `page-suivante` conservés ; aucun jeton ni composant inventé.

## Anti-hallucination
- [x] Aucune API, fonction ou import inventé : `count` de drizzle-orm (`SQL<number>`, mappé par
  `Number`, `node_modules/drizzle-orm/sql/functions/aggregate.js:4-5`) ; `PaginationEllipsis`
  exporté par `src/components/ui/pagination.tsx:100,127` ; `compte?: string` dans `ListeClients`
  (`liste-clients.tsx:48`, rendu `:96-97`) ; `PageDeClients` réexporté par `index.ts:8`, seul
  consommateur écran `page.tsx:20,31`.
- [x] Aucune logique plausible mais fausse : `numerosMontres` déroulé à la main sur les 5 cas
  d'AC4 et l'écart de 2 pages (page 4 sur 20 → `1 2 3 4 5 … 20`) ; `resumeDe` calcule la fin de
  plage sur les lignes lues (dernière page couverte) ; clés d'ellipse uniques. Réserve : R1.
- [x] Les commentaires disent ce que fait le code (en français, à jour).

## Verified facts vs code
- Faits du plan confirmés sur `dev` (`TAILLE_PAGE_CLIENTS = 50` à `:24`, `listerClients` →
  `repository.lister` à `:99-100`, `compte?` à `liste-clients.tsx:48`). Aucune contradiction ;
  l'écart avec l'issue (50 et non 20) est respecté partout.

## Rules compliance
- [x] Conventions du dépôt respectées (nommage et commentaires en français, `server-only`
  conservé, test pur n'important que des types du module).
- [x] `docs/review-rules.md` absent : aucune règle de revue projet.
- [x] Aucun ADR accepté contredit (002, 008, 015/016, 024).
- [x] Outils du profil seulement (Vitest ; contrôle visuel playwright/chromium par l'implémenteur).
- [x] Design system : composants du système seulement, aucune valeur en dur, ajout documenté
  dans `docs/design-system.md` dans le même commit ; écran dérivé (gabarit Liste), pas de
  `docs/designs/<id>/`.

## Tests
- [x] `docs/verif/` propre (`ztp-gate.sh verif-clean` → 0).
- [x] Record courant pris comme preuve (`ztp-gate.sh verif-current` → 0, `Tree: e51bcfb…`,
  `Verification status: complete`) : `pnpm test` exit 0 (15 fichiers, 34 passed, 0 skipped),
  `pnpm typecheck` exit 0, `pnpm verifier` exit 0, `Test focused` des tâches 2 et 3 exit 0.
- [x] Gel tenu (`ztp-gate.sh tests-frozen` → 0).
- [x] Un test par critère (AC1 intégration repository ; AC2–AC4 fonction pure de l'écran),
  budget 4/25, aucune des six formes creuses.
- [x] Neutralisation : `.where(and(...filtres))` → `.where(and(...filtres.slice(1)))` dans
  `clients-chantiers.repository.ts:120` (clause entreprise retirée du seul comptage) ; lancé
  `pnpm vitest run src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` →
  **1 rouge** (AC1, `expected 4 to be 3`), 5 verts ; restauré, `git diff --exit-code` 0.
- [x] Aucun test devenu redondant (« la liste est paginée par 50 » garde sa règle).

## Regressions
- [x] Aucun impact sur l'existant : un seul consommateur écran de `PageDeClients` et de
  `PageDeListe` ; `e2e/clients.spec.ts` ne vérifie ni « Page N » ni le pied ; coût ajouté : un
  `count(*)` par affichage, sur l'index `entreprise_id` existant.

## Findings
- **R1 — minor — `src/modules/clients-chantiers/clients-chantiers.repository.ts:110-121` —
  ouvert.** Lignes et total lus par deux requêtes séparées, sans instantané commun : un client
  créé ou supprimé entre les deux peut fausser l'affichage un instant (« Clients 51 à 100 sur
  99 »). Effet passager, sans écriture ni fuite, très improbable pour une TPE. Correction
  possible : `count(*) over()` dans la même requête, ou les deux lectures en transaction
  `repeatable read`.

Observation hors périmètre, sans sévérité (code de s02, `liste.ts:117-126`) : une page au-delà
de la dernière (`/clients?page=9` avec 125 clients) affiche l'état « vide » (« aucun client
encore », « Nouveau client ») ou, avec une recherche, « sans résultat ». À proposer en issue :
le total désormais connu permet de le corriger.

## Not verified
- Le rendu de l'ellipse n'a jamais été vu à l'écran (`erp_demo` n'a que 3 pages ; il en faut
  plus de 7). Logique prouvée par AC4, pas le rendu. Geste humain : base locale d'au moins 400
  clients, `/clients?page=5` à 1440 et 390 px, clair et sombre.
- Le relecteur n'a rien rendu lui-même ; le relevé visuel (pages 1 à 3, recherche « dupon »,
  16 captures) vient du record de l'implémenteur.
- Annonce de la pagination avec ellipses par un lecteur d'écran (`aria-hidden` sur l'ellipse).
- E2E et build non lancés : `E2E: pnpm test:e2e` au ship (`E2E stage: ship`, `E2E scope:
  story`, `e2e/clients.spec.ts` rejouée comme filet) ; `Build: pnpm build` non requis
  (`Build stage: ship-if-route`, aucune route ne bouge).
- Pas de test de concurrence sur la cohérence lignes / total (R1).
- Test humain de la stratégie à faire par le PO : parcourir `/clients`, chercher, changer de
  page, relire « 1 client » et « Clients A à B sur N ».

## Verdict
Max severity: minor
Ship allowed: yes
