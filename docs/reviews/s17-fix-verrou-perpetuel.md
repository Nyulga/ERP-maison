# Review — Story s17-fix-verrou-perpetuel

> Fresh-context review. Each issue classified: critical / major / minor.
> Diff reviewed: `git diff dev...feature/s17-fix-verrou-perpetuel` (merge base `bcc68ec` → `134cb6c`; commits `6eba42c`, `77d0ef7` tests, `134cb6c` story). `dev` has since moved to `e7e0770` (docs only: `.claude/rules/tests/strategie.md`, `tests.md`) — no overlap with the code.

Review status: complete
Reviewed head: 134cb6cc87cbacb1d9880eed017d94bba6e5ae24
Review scope: story

## Fix history

| Attempt | Trigger | Before | After | Status | Duration / evidence |
| --- | --- | --- | --- | --- | --- |

Critical fixes used: 0 / 2
Major fixes used: 0 / 1
Fix action: none

## Original s01 findings (ship gate of this defect)

Source: `dev:docs/reviews/s01-connexion-equipe.md:75-77`.

- **F6 (major) — closed.** `equipe.connexion.ts:136-144`: a refusal past rank 5 with no lock calls `verrouiller(…, maintenant)` → `poserVerrouSiAbsent(email, maintenant + DUREE_VERROU_MS)`; rank 5 goes through the same conditional write (`:97-104`). `equipe.repository.ts:77-91`: `UPDATE … SET verrouille_jusqua WHERE email = $ AND verrouille_jusqua IS NULL`. Evidence: (1) AC1 green in the record, and neutralizing the refusal-branch write turns it red (spot check N1); (2) the ticket's reproduction gesture replayed by me on `erp_test` (implementer's script read first: real service, real repository, injected clock, one rolled-back transaction, hard-coded `localhost:5432/erp_test`), exit 0: start `{echecs:5, verrou:null}` → right password at T0 `ok=false`, row `{echecs:6, verrou:08:15:00Z}` (= T0 + 15 min) → T0+15 min−1 s `ok=false` → T0+15 min+1 s `ok=true`, row cleared. Same output as the record.
- **F7 (minor) — closed.** `docs/decisions/021-verrou-pose-au-refus.md` §Decision 1-2 records the PO decision of 2026-12-11 (rank reserved before verification; past the 5th attempt, refusal without verification even with the right password), plus the new lock-on-refusal rule (3-4). ADR 018 untouched (`git diff dev -- docs/decisions/018-…` empty), as its immutability requires; ADR 021 states it completes 018 §5.
- **F8 (minor) — closed.** `git grep -n -E "lireTentatives|enregistrerTentatives" -- ':!docs'` → no match. The layer test reads the count through the next `reserverEssai` (rang 21, `compteur-echecs…:57`). `enregistrerTentatives` went too (plan Q1 a), with no remaining caller.

## Plan compliance
- [x] The code does what the plan specifies, nothing more — tasks 1-5 all present: contract (`equipe.types.ts:84-89`), repository (`:77-91`, both methods removed), service refusal branch + rank 5 through the same write, ADR 021, record. Production edits in the test commit `6eba42c` (skeleton, contract) were declared in `docs/tests/…` "Écarts au plan" and accepted in tests mode. Nothing in the diff the plan did not ask for.
- [x] Run interdicts respected — `git diff --exit-code dev HEAD -- equipe.service.test.ts equipe.connexion.test.ts equipe.repository.int.test.ts test/fabriques.ts docs/decisions/018-… drizzle package.json pnpm-lock.yaml` → exit 0. Refusal message unchanged (`echec()` untouched, same object in every branch). No migration, no dependency, no route, no `src/app/` file. #5 and #6 untouched.

## Anti-hallucination
- [x] No invented API/function/import — `isNull` exported by drizzle-orm (`node_modules/drizzle-orm/sql/expressions/conditions.d.ts:206`); `dansUneTransactionAnnulee` (`src/core/db/test/transaction-annulee.ts`), `tentativesConnexion` (`equipe.schema.ts`), `uneHorlogeReglable`/`MINUTE_MS`/`DEBUT` (`test/fabriques.ts`), `RepositoryEquipe` type import, `DUREE_VERROU_MS` — all opened, names and signatures match. Every `RepositoryEquipe` implementer (`creerRepositoryEquipe`, `FauxRepositoryEquipe`) carries the new method; type check exit 0 in the record.
- [x] No plausible-but-wrong value or logic — checked: (a) `reserverEssai` resets an expired lock in the same statement, so a non-null `verrouilleJusqua` returned to the service is always a lock in progress → the `== null` guard is exact; (b) race rank 5 in argon2 vs rank 6 refusal: rank 6 lays `T6+15`, rank 5's later write is a no-op (`IS NULL`) → never prolonged; (c) success concurrent with a refusal: `effacerTentatives` deletes the row, a later `UPDATE` matches no row; (d) 15 min computed by the service, not the repository (ADR 021 §4). One inaccurate comment, F1 below.
- [x] The code matches what it claims to do — except the comment of F1.

## Rules compliance
- [x] Repo conventions followed (AGENTS.md) — French, comments with ADR references, functions well under 60 lines, horloge injected, parameterized Drizzle query (`entrees-et-sorties`), same failure message (`sessions-et-jetons`). `pnpm verifier` exit 0 in the record.
- [x] Approved docs/review-rules.md applied — absent: no project review rules applied.
- [x] No accepted ADR contradicted — ADR 018 §5 ("un essai refusé pendant le verrou ne le prolonge pas") held by the `IS NULL` clause; ADR 021 consistent with the code.
- [x] Only the tools the project profile names — Vitest via `Test focused`; no E2E, no browser.
- [x] Design system respected — N/A: no screen in the diff.

## Tests
- [x] `docs/verif/` holds only `.md` records — `find docs/verif -mindepth 1 \( -type d -o ! -name '*.md' \)` printed nothing.
- [x] Verification record checked (`ztp-gate` not installed; by hand: `git diff --quiet 4e374cc HEAD -- . ':(exclude)docs'` → exit 0): **current, taken as proof** — `pnpm test` exit 0 (24 passed, 11 files), `pnpm typecheck` exit 0, `pnpm verifier` exit 0, `Verification status: complete`. Suite and type check not re-run. "Not proven here" read: E2E/build at ship; real simultaneity of `poserVerrouSiAbsent` vs rank 5 not proven.
- [x] Freeze held — `git log -1 --format=%H --fixed-strings --grep='test(s17-fix-verrou-perpetuel): acceptance tests'` → `77d0ef7`; `git diff --exit-code 77d0ef7 HEAD -- <the 7 frozen files>` → exit 0. The story commit only flips `docs/tests/…` to `validated: yes` with the tests-mode verdict.
- [x] One test per acceptance criterion, named by its id — AC1 → `equipe.verrou.test.ts:27` (service, fake repository), + the plan's persistence-layer test `compteur-echecs…:79` (the email/`IS NULL` clauses, only provable on the real base). Budget 2/25. No hollow shape found: the fake's `trouverMembreParEmail` failure fires once after the rank reservation (genuine interruption point), the 15 min − 1 s bound blocks a "reset the counter" fix.
- [x] Spot check (each with `Test focused` = `pnpm vitest run {files}`, restored by `git checkout -- <file>`, `git diff --exit-code` clean after each):
  - N1 — refusal-branch write removed (`equipe.connexion.ts:141`) → on `equipe.verrou`, `equipe.service`, `equipe.connexion` tests: **1 red / 4** (AC1, `expected false to be true`).
  - N2 — `isNull(…)` clause dropped (`equipe.repository.ts:88`) → on `compteur-echecs…`: **1 red / 2** (`:99`, lock replaced).
  - N3 — `eq(email)` clause dropped (`:87`) → **1 red / 2** (`:92`, neighbour locked).
  - N4 — service guard `if (essai.verrouilleJusqua == null)` → `if (true)` → **0 red / 4**. Expected, not a hole: the invariant "never prolonged" lives in the repository's `IS NULL` (N2 red on the real base); the service guard only spares a no-op `UPDATE` during a lock and has no observable effect.
- [x] Tests the story made redundant — none; the s01 layer test was adapted (read through `reserverEssai`, setup through a direct insert), assertions kept.

## Regressions
- [x] No impact on existing code paths — `seConnecter` callers unchanged (signature same). `creerRepositoryEquipe` used by `src/assemblage/equipe.ts`, `session.int.test.ts`, `clients-chantiers.repository.int.test.ts`: none called the removed methods (`git grep`). `TentativesConnexion` type now used only by the frozen fake (`test/faux-repository.ts:11,19,63`): it cannot move without editing a frozen file; left as is, not a finding.
- E2E and build not triggered: no spec under `e2e/` and no route, manifest or packaging file in the diff (`git diff dev...HEAD --name-only` filtered on `e2e/|src/app/|next.config|package.json|drizzle` → nothing). `E2E scope: story`, `E2E smoke: —`, `Build stage: ship-if-route` → nothing runs at ship for this story.

## Findings
- F1 — minor — `src/modules/equipe/equipe.connexion.ts:137-139` — The comment says this branch fires because "l'essai du 5e rang s'est interrompu avant d'écrire le sien". In an ordinary simultaneous burst (s01 F1), ranks 6+ reach this branch while rank 5 is still in argon2, uninterrupted — the common case, which the doc of `verrouillerSiDernierEssai` (`:93-96`) describes correctly. A reader will think the branch is a rare recovery path. Rule `principes` §5 (no inaccurate comment). Fix: "sans verrou encore posé — le 5e essai est en cours ou s'est interrompu". — open.
- F2 — minor — `.claude/rules/tests/strategie.md:31` — Row 5 ("5 échecs → verrou de 15 min…") lists only `equipe.service.test.ts` and `equipe.connexion.test.ts`; the new test that holds "jamais refusé pour toujours" (`equipe.verrou.test.ts`) and the `poserVerrouSiAbsent` layer test are not mapped, so the next planner does not see where the rule is protected. Not asked by the plan; a one-line doc update. — open.

## Not verified
- **Real simultaneity** of a rank-6 `poserVerrouSiAbsent` and a rank-5 write finishing argon2 at the same instant: proven sequentially on the real base (N2), not under concurrent connections. Postgres evaluates the `WHERE` under the row lock, so the risk is low, but it was not run.
- **A real crash** of the process between reservation and lock: simulated by a thrown error in the fake (AC1) and by a seeded row on `erp_test` (reproduction); no actual process kill or DB outage.
- Full suite and type check: taken from the current record, not re-run here.
- Screen: not opened (no screen in the diff). Human gesture, if wanted: on the local dev base, set `tentatives_connexion` to `(<your e-mail>, 5, NULL)`, sign in at `/connexion` with the right password → "E-mail ou mot de passe incorrect." ; retry after 15 min → signed in.

## Verdict
Max severity: minor
Ship allowed: yes
