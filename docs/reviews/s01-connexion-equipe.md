# Review — Story s01-connexion-equipe

> Fresh-context review. Each issue classified: critical / major / minor.
> Diff reviewed: `git diff 9801dda 5a8d655` (correction 1 : 8d4e977 F2+F4, 9031684 et 8d6e5a5 tests F1, 5a8d655 code F1) et ses appelants (`src/app/connexion/actions.ts`, `equipe.service.ts`). Revue initiale : `git diff dev...feature/s01-connexion-equipe` à 9801dda.

Review status: complete
Reviewed head: 5a8d655
Review scope: correction

## Fix history

| Attempt | Trigger | Before | After | Status | Duration / evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | major (F1 ; F2 et F4 dans la même correction) | 9801dda | 5a8d655 | reviewed | 2026-12-11 ; F1, F2, F4 clos ; F6 (major) découvert ; voir décision du PO |

Critical fixes used: 0 / 2
Major fixes used: 1 / 1
Fix action: none

### Décision du PO sur les constats (2026-12-11)
- `Fix level` passe de `critical` à `major` **pour tout le projet** (`AGENTS.local.md`) : un
  majeur est corrigé avant livraison.
- **F1** (verrouillage contournable par essais simultanés) : corrigé dans cette story.
- **F2** (texte de l'ADR 018 et du plan, minimum de 12 caractères non consigné) : corrigé
  dans la même correction.
- **F4** (garde « hôte local » du script de remise à zéro contournable par `?host=`) :
  corrigé dans la même correction.
- **F3** (clause entreprise de la jointure de `lireSession` non exercée par AC4, test figé) :
  ticket https://github.com/Nyulga/ERP-maison/issues/5.
- **F5** (sessions expirées et tentatives jamais purgées) : ticket
  https://github.com/Nyulga/ERP-maison/issues/6.
- **Après la revue de la correction 1** (budget majeur épuisé, 1 / 1) : **F6** (majeur,
  blocage définitif si le 5e essai s'interrompt avant le verrou), **F7** et **F8** (mineurs)
  restent ouverts et sont livrés tels quels ; correction par le ticket dédié
  https://github.com/Nyulga/ERP-maison/issues/7, juste après la livraison de s01.

## Plan compliance
- [x] The code does what the plan specifies — section « Correction F1 » du plan : `reserverEssai` atomique (`INSERT … ON CONFLICT DO UPDATE … RETURNING`, `equipe.repository.ts:73-92`) appelé avant toute vérification (`equipe.connexion.ts:123`) ; refus sans vérification sur verrou en cours ou `rang > 5` (`:49-52`) ; échec au rang 5 → verrou de 15 min (`:83-91`) ; succès → `effacerTentatives` (`:132`) ; verrou échu → rang 1 (SQL `CASE`). F2 : ADR 018 §2, §4, §6 et plan (tâches 1, 5, 8, Test strategy) réécrits. F4 : garde extraite dans `scripts/e2e/url-base-e2e.ts`. Rien hors de ces trois constats, hormis `Fix level: major` (décision du PO consignée).
- [x] Run interdicts respected — tests rouverts seulement par la voie « Test contested » (décision du PO, docs/tests revalidé `validated: yes` au 2e passage) ; aucun `package.json`/lock touché ; aucune migration (la table `tentatives_connexion` existe, aucune colonne ajoutée) ; SQL par le gabarit `sql` de drizzle, paramétré (`entrees-et-sorties`).

## Anti-hallucination
- [x] No invented API/function/import — ouverts : drizzle `insert().values().onConflictDoUpdate({ target, set }).returning({...})`, gabarit `sql` (importé `drizzle-orm`), `RepositoryEquipe.reserverEssai` (`equipe.types.ts:105`) implémenté par le vrai (`equipe.repository.ts:176`) et le faux (`faux-repository.ts:44`) ; `pg-connection-string` `parse` (garde F4 confrontée au vrai parseur, ci-dessous).
- [ ] No plausible-but-wrong value or logic — état « rang ≥ 5 sans verrou » sans issue (F6).
- [x] The code matches what it claims to do — hors F6.

## Rules compliance
- [x] Repo conventions followed (AGENTS.md) — horloge injectée (`maintenant` passé au repository), seuil et durée au service, repository sans seuil ; fonctions ≤ 60 lignes, `pnpm verifier` exit 0 au relevé. Écart : `lireTentatives` ne sert plus qu'à un test (F8, `principes` §3).
- [x] Approved docs/review-rules.md applied — absent, aucune règle appliquée.
- [ ] No accepted ADR contradicted — ADR 018 §5 ne consigne pas la décision du PO sur la rafale (F7) ; F2 clos.
- [x] Only the tools the project profile names — Vitest, PostgreSQL local (`erp_test`).
- [x] Design system respected — sans objet : aucun écran touché par la correction.

## Tests
- [x] `docs/verif/` holds only `.md` records — `find docs/verif -mindepth 1 ( -type d -o ! -name '*.md' )` vide.
- [x] Verification record checked (`bash /d/tools/zero-to-prod/src/hooks/ztp-gate.sh verif-current s01-connexion-equipe` → 0, `Tree: 617a060…`, `Verification status: complete`) : current, taken as proof — `pnpm test` exit 0 (11 tests, 7 fichiers), `pnpm typecheck` exit 0, `pnpm verifier` exit 0. Suite et type check non relancés. « Not proven here » lu : e2e et build au ship ; risque du rang 5 interrompu → F6.
- [x] Freeze held: `ztp-gate.sh tests-frozen s01-connexion-equipe` → 0 (gel au commit 8d6e5a5, liste étendue aux 2 tests F1 et au faux repository) ; `ztp-gate.sh acceptance-tests s01-connexion-equipe` → 0.
- [x] One test per acceptance criterion, named by its id — AC1 à AC7 inchangés ; + 2 tests de couche nommés F1 (`equipe.connexion.test.ts`, `compteur-echecs.repository.int.test.ts`). Budget 9/25. Le faux `reserverEssai` porte la remise à 1 du verrou échu, mais le vrai est tenu par le test de couche sur la vraie base : substituables (forme 6 écartée).
- [x] Spot check (`Test focused: pnpm vitest run {files}`, chaque fois restauré, `git diff --exit-code` propre) :
  - clause `rang > 5` neutralisée → **1 rouge** (F1, `equipe.connexion.test.ts:43`, le bon mot de passe ouvre une session) ;
  - ancien ordre vérifier-puis-compter (lecture du verrou, argon2, réservation sur échec seulement) → **1 rouge** (F1, `:43`) ;
  - `>= 5` au lieu de `> 5` → **1 rouge** (AC7, `equipe.service.test.ts:108`, le témoin à 4 échecs ne se connecte plus) ;
  - verrou réécrit à chaque refus (prolongation) → **1 rouge** (AC7, `:116`) ;
  - remise à 1 du verrou échu retirée du SQL → **1 rouge** (`compteur-echecs.repository.int.test.ts:56`, rang 6 au lieu de 1).
- [x] Tests the story made redundant — aucun.

## Regressions
- [x] No impact on existing code paths — seul appelant de `seConnecter` : l'action `src/app/connexion/actions.ts:19` via `equipe.service.ts:108`, signature inchangée. `enregistrerTentatives` n'est plus appelé qu'au rang 5 ; `lireTentatives` plus du tout en production (F8). Script de remise à zéro : même contrat, garde plus stricte (une URL `?sslmode=…` est désormais refusée — voulu, message explicite).

## Findings
- F1 — major — `src/modules/equipe/equipe.connexion.ts:123-124`, `src/modules/equipe/equipe.repository.ts:73-92` — Verrouillage contournable par essais simultanés — **closed** : rang réservé atomiquement avant argon2 ; au-delà de 5, refus sans vérification. Preuves : test de couche, 20 réservations simultanées sur la vraie base → rangs 1 à 20 ; test de service F1 (rafale de 10 faux + bon → refusé, 0 session) ; deux neutralisations ci-dessus le rougissent ; sonde de l'implémenteur sur `erp_test` (relevé).
- F2 — minor — `docs/decisions/018-connexion-et-installation.md`, `docs/plans/s01-connexion-equipe.md` — **closed** : `timingSafeEqual` retiré (ADR §6, plan tâches 1 et 5, Test strategy ; `grep` : ne reste que la mention « pas de `timingSafeEqual` »), cookie sans `Max-Age` (ADR §4, tâche 8), minimum de 12 caractères (ADR §2).
- F3 — minor — `src/modules/equipe/equipe.repository.int.test.ts:73-79` vs `src/modules/equipe/equipe.repository.ts` (`lireSession`) — clause entreprise de la jointure non exercée — open, suivi en https://github.com/Nyulga/ERP-maison/issues/5 (décision du PO).
- F4 — minor — `scripts/e2e/url-base-e2e.ts:16-26` — **closed** : garde confrontée à `pg-connection-string` (script jetable, scratchpad) : `?host=distant`, `?sslmode=`, `socket:`, `#x`, `%2F` dans l'hôte, `/erp_e2e/`, `/erp`, hôte distant → refusés ; `localhost` et `[::1]` sur `/erp_e2e` → acceptés, et `pg` y lit bien `localhost|::1` / `erp_e2e`.
- F5 — minor — `src/modules/equipe/equipe.schema.ts` — sessions et tentatives jamais purgées — open, suivi en https://github.com/Nyulga/ERP-maison/issues/6 (décision du PO).
- F6 — major — `src/modules/equipe/equipe.connexion.ts:49-52, 83-91, 123-124` — **Verrou perpétuel si l'essai de rang 5 n'écrit pas son verrou.** Le rang 5 est réservé, puis argon2 tourne (plusieurs dizaines de ms) avant `enregistrerTentatives`. Si cet essai s'interrompt entre les deux (erreur de base sur `trouverMembreParEmail` ou `enregistrerTentatives`, redémarrage ou arrêt du processus — y compris un manque de mémoire provoqué par une rafale d'argon2 sur d'autres e-mails), la ligne reste à `echecs ≥ 5`, `verrouille_jusqua NULL`. Chaque essai suivant réserve un rang > 5, sans verrou : refusé sans vérification (`:52`), et rien ne l'efface — la remise à 1 n'a lieu que sur un verrou **échu** (`equipe.repository.ts`, `CASE WHEN verrou <= maintenant`), l'effacement que sur un succès, désormais inatteignable. L'e-mail — y compris celui du chef d'entreprise, seul compte de l'instance en s01, sans écran de déblocage — est refusé pour toujours, au lieu des 15 min d'AC7 ; seule une intervention en base le libère. Introduit par la correction (avant elle, une interruption perdait un échec, sans bloquer). Major, non critical : il faut une panne au bon instant, rien ne fuit ni ne se contourne ; mais l'état est sans issue. Correction concrète : dans la branche de refus, quand `essai.verrouilleJusqua == null` et `essai.rang > 5`, poser un verrou de 15 min **seulement s'il n'en existe pas** — une écriture conditionnelle atomique (`UPDATE tentatives_connexion SET verrouille_jusqua = $maintenant + 15 min WHERE email = $1 AND verrouille_jusqua IS NULL`, nouvelle méthode du repository, durée passée par le service) ; écrire le verrou du rang 5 avec la même condition, pour qu'un refus de rafale arrivé avant lui ne soit jamais prolongé. Ainsi l'état bloqué se résorbe au plus tard 15 min après le refus suivant. Un test de service dans le budget (10/25) : faux repository dont `trouverMembreParEmail` lève au rang 5, puis essai suivant refusé, puis bon mot de passe accepté après 15 min + 1 s — open.
- F7 — minor — `docs/decisions/018-connexion-et-installation.md:36-38` — L'ADR décrit « après 5 échecs… refusés 15 minutes » sans la décision du PO du 2026-12-11 : rang réservé avant la vérification, et au-delà du 5e essai d'une fenêtre, refus sans vérification même avec le bon mot de passe. Elle ne vit que dans le plan (« Correction F1 ») et dans un commentaire de code ; l'ADR n'est pas fusionné, compléter le §5 avant le ship — open.
- F8 — minor — `src/modules/equipe/equipe.types.ts:96`, `src/modules/equipe/equipe.repository.ts:45-54, 173` — `lireTentatives` n'a plus d'appelant en production (le service lit le rang par `reserverEssai`) ; seul `compteur-echecs.repository.int.test.ts:35` s'en sert. Code mort dans le contrat (`principes` §3, « supprimer vaut mieux qu'ajouter ») ; l'assertion `:35` peut lire le rang par le prochain `reserverEssai` ou rester, mais alors le dire — open.

## Not verified
- **F6 en conditions réelles** : démontré à la lecture du code et du SQL (aucune branche ne remet à zéro une ligne `echecs > 5, verrou NULL`), non reproduit par une panne provoquée. Geste : sur `erp_test`, insérer `('x@example.com', 5, NULL)` dans `tentatives_connexion`, tenter une connexion avec le bon mot de passe d'un membre `x@example.com`, puis à nouveau 16 min plus tard → refusée les deux fois.
- **F1 par HTTP** : prouvé au service (faux repository) et au repository (vraie base, pool) ; jamais par l'action serveur réelle. Geste : 20 requêtes simultanées sur `/connexion` (port 3001, `erp_e2e`), dont le bon mot de passe en dernier → refusé, puis lire `tentatives_connexion`.
- **AC1 de bout en bout** (`e2e/connexion.spec.ts`) : `E2E stage: ship`, non lancé ; **build de production** : `Build stage: ship-if-route` (route `/connexion` ajoutée par la story), au ship.
- **Script de remise à zéro** : la garde est prouvée sur le parseur de `pg` ; le script n'a pas été lancé contre une base (destructif).
- **Écrans, cookie `Secure` hors `localhost`, Firefox/Safari** : inchangés depuis la revue initiale, mêmes réserves (captures de l'implémenteur seulement ; préprod/production « à créer » ; `E2E targets: chromium`).
- Commandes à `—` dans `AGENTS.local.md` (`Deploy`, `Smoke test`, `Rollback`, `Secret scan`, …) : non lancées, hors du périmètre d'une revue.

## Verdict
Max severity: major
Ship allowed: yes
