# Review — Story s23-fix-liste-telephone

> Fresh-context review. Each issue classified: critical / major / minor.
> Diff reviewed: initial review `git diff dev...feature/s23-fix-liste-telephone` (story diff, commit 88f2cc4);
> correction review `git diff 88f2cc4 461ad88` (one line in `src/components/blocs/tableau-clients.tsx`, plus the report), and its callers.
> Work source: `docs/tickets/s23-fix-liste-telephone.md` (GitHub issue #16). Track: flow.

Review status: complete
Reviewed head: 461ad88
Review scope: correction

## Fix history

| Attempt | Trigger | Before | After | Status | Duration / evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | major (F1) | 88f2cc4 | 461ad88 | reviewed — F1 closed, no new finding | 2026-12-12; `docs/verif/` record current (Tree 8bd3eee), rendered check in `.ztp/evidence/s23-fix-liste-telephone/revue-correction/` |

Critical fixes used: 0 / 2
Major fixes used: 1 / 1
Fix action: none

## Plan compliance
- [x] The code does what the plan specifies, nothing more — tasks 1-4 present: optional `enFichesSurTelephone` variant in `src/components/ui/table.tsx`; `TableauClients` and its skeleton use it; `docs/design-system.md` rule and inventory updated in the same commit; UI check with captures in `.ztp/evidence/s23-fix-liste-telephone/`. No extra file.
- [x] Run interdicts respected — `tableau-lignes-devis.tsx` untouched and passes no prop (context `false`, so the same classes as before and no roles); no `data-testid` renamed or removed (`ligne-client`, `client-nom`, `client-email`, `client-telephone`, `client-ville`, `lien-modifier` still there); one DOM, no second copy of the list (50 `ligne-client` per page at every width); no hard-coded color or size (Tailwind spacing and token utilities only); `git diff dev...HEAD --name-only -- src/modules src/app e2e drizzle` returns nothing; the PO's server on port 3000 was left running.

## Anti-hallucination
- [x] No invented API/function/import — checked: `cn` (`@/lib/classes`), `Skeleton`, `Avatar`; `React.createContext` and `<Context value>` as provider (React 19.3.1, `package.json`), used in a file already marked `"use client"` (`table.tsx:1`), so there is no RSC context problem; Tailwind 4 utilities `wrap-anywhere` (present in `node_modules/tailwindcss/dist/lib.js`), `max-md:`, `sr-only`, and arbitrary variants on the `tr`.
- [x] No plausible-but-wrong value or logic — breakpoint checked at the edge: 767 px gives `display: block`, 768 / 800 / 1023 px give `display: table`, with 0 horizontal overflow on the page and in the container. F1 (empty cell removed from the accessibility tree) is corrected by 461ad88, see below.

### Correction 1 (88f2cc4 → 461ad88)
- Diff: only `FICHE` changes, `max-md:[&>td:empty]:hidden` → `max-md:[&>td:empty]:py-0`, plus a French comment that says why (`tableau-clients.tsx:58-64`). Nothing else under `src/`, `e2e/`, `drizzle/`. It matches the fix suggested in F1.
- Why it works: in card mode `TableCell` is `max-md:block max-md:py-0.5` and has no border (`src/components/ui/table.tsx:153-166`). The arbitrary variant on the `tr` (`.x > td:empty`) is more specific than the cell's own `max-md:py-0.5`, so an empty cell ends up `display: block` with no padding and no content: it takes no visible space, and it stays in the accessibility tree. Above `md` the class does nothing.
- Callers: `FICHE` is used by `LigneDuTableau` and `TableauClientsEsquisse`. In the skeleton every cell holds a `Skeleton`, so `:empty` never matches there. The only consumer is `ListeClients` (`src/components/blocs/liste-clients.tsx:26-27, 100, 185`). `e2e/clients.spec.ts:42-45` reads `client-telephone` / `client-ville` on Desktop Chrome, where nothing changes.
- The comment is accurate. `docs/design-system.md:62, 77` says nothing about hidden empty cells, so nothing there is out of date.
- [x] The code matches what it claims to do (cards, no side scroll, unchanged desktop table, whole card clickable).

## Rules compliance
- [x] Repo conventions followed (French, `cn()`, comments in French, commit `fix(<id>): …`).
- [x] `docs/review-rules.md` is absent: no project rule applied.
- [x] No accepted ADR contradicted.
- [x] Only the tools the profile names — Playwright with Chromium for the UI check.
- [x] Design system respected — a prop variant of the existing `Table` (rule `design-system`: « une variante étend le composant existant »), tokens only (`text-texte-2`, `bg-surface-*`, `bg-ambre`), `docs/design-system.md` updated in the same commit. No `docs/designs/<id>/` (derived screen, no mockup required).

## Tests
- [x] `docs/verif/` holds only `.md` records — `ztp-gate verif-clean` exit 0.
- [x] Verification record checked — `ztp-gate verif-current s23-fix-liste-telephone` exit 0 (Tree 2d5ddaa = committed tree outside docs/), `Verification status: complete`, `pnpm test` exit 0 (34 passed, 15 files), `pnpm typecheck` exit 0, `pnpm verifier` exit 0. Taken as proof, not re-run. Its "Not proven here" section is read and carried below.
- [x] Correction 1 — `ztp-gate verif-current s23-fix-liste-telephone` exit 0 and `verif-clean` exit 0 on 461ad88. The record's `Tree: 8bd3eeef…` equals `git rev-parse HEAD^{tree}`, and `git diff --quiet 8bd3eee HEAD -- . ':(exclude)docs'` gives 0. `Verification status: complete`: `pnpm test` exit 0 (34 passed, 15 files, 0 skipped), `pnpm typecheck` exit 0, `pnpm verifier` exit 0. Taken as proof, not re-run.
- [x] Freeze — not applicable: no `test(<id>)` commit and no `docs/tests/<id>.md` (`ztp-gate tests-frozen` exits 1 « no acceptance tests », as expected when nothing is frozen). `ztp-gate acceptance-tests s23-fix-liste-telephone` exit 0: one row per criterion, each one `UI check`.
- [x] One test per acceptance criterion — all four ACs are purely visual (stacked layout, no side scroll, desktop table unchanged, list states). I agree with the plan's choice: a test that counts cards would stay green on the old table, and asserting widths is forbidden outside `/ztp-design-system`. The rendered-screen pass below replaces the tests. AC3 non-regression is also covered by `e2e/clients.spec.ts` (Desktop Chrome, `playwright.config.ts:17`) at ship.
- [x] Spot check — presentation-only change, so no mutation. Rendered evidence instead (my own pass, below). The same holds for correction 1: no test was added, which follows the doctrine (purely visual, so no component test). The proof is the rendered pass below.
- [x] Tests made redundant — none.

### Rendered-screen pass (this review)
`next dev` on port 3123, `DATABASE_URL` → `erp_demo` (read only, plus the login session row), account `chef-demo@example.com`, Chromium via Playwright. Server stopped afterwards; port 3000 untouched.
- AC1 — 390 px: each client is a card (avatar and name, then e-mail, phone, city as secondary text aligned under the name; empty phone/city lines collapse). A touch tap on the e-mail line of the 5th card opened `/clients/6a32677d-…` with `champ-nom` = « Anaïs Mercier ». A tap in the bottom-right corner of the 2nd card also opened that client's page. OK.
- AC2 — 390 and 360 px, light and dark, on `/clients`, `?page=2`, `?q=e` and `?q=zzzzqq`: `scrollWidth − clientWidth` = 0 for the page and for the table container; no element extends past the viewport. Long name (« Association culturelle et sportive … du Rhône ») wraps inside the card. OK.
- AC3 — 1440 px: `display: table`, header row visible (`table-header-group`, static), rows 61 px, the same layout as before the change. OK.
- AC4 — 390 / 360 px: no-result state and pagination are readable in both themes. Loading: my attempt to hold a client navigation failed (the loading boundary is fetched with the route), so I relied on the implementer's capture `ecran-chargement-390-dark.png`, which shows skeleton cards. Empty and error states: not rendered (see "Not verified").

### Rendered-screen pass, correction 1 (461ad88)
My own `next dev` on port 3123, `DATABASE_URL` → `erp_demo` (read only), account `chef-demo@example.com`, Chromium via Playwright. Server stopped afterwards (port 3123 freed); the PO's server on port 3000 kept running; `git status` clean. Captures: `.ztp/evidence/s23-fix-liste-telephone/revue-correction/rev-f1-*.png`.
- `/clients?q=Bernard`, 390 light, 390 dark and 360 light: the 3 clients with no phone (Anaïs, Inès, Maëlle Bernard) have 4 cells. The accessibility snapshot of « Anaïs Bernard » is `cell "Anaïs Bernard"` (link), `cell "client-demo-012@example.com"`, `cell` (empty), `cell "Chambéry"`, so « Chambéry » now sits under « Ville ». The empty phone cell is `display: block` with no padding and collapses. The capture shows name, e-mail, then city, with no gap. 0 horizontal overflow on the page and in the container.
- Pages 1-3 at 390 px: 25 clients with no city, including « Anaïs Guérin » with neither phone nor city. Snapshot: 4 cells (`cell`, `cell` for the two empty ones). Both empty cells collapse.
- 1440 px: the empty phone cell is still a `table-cell`, the same height as its row. The desktop table is unchanged.

## Regressions
- [x] No impact on existing code paths — the only other caller of `Table`, `tableau-lignes-devis.tsx`, passes no prop and therefore renders exactly the previous classes (`overflow-x-auto`, `min-w-xl`) with no added roles; `LignesDevis` has no caller under `src/app/`. `ListeClients` (page, `loading.tsx`, `error.tsx`) is the only consumer of `TableauClients`/`TableauClientsEsquisse`. Desktop rendering is unchanged (all new classes are prefixed `max-md:` or move an existing class to `md:`).

## Findings
- F1 — major — `src/components/blocs/tableau-clients.tsx:60` (`max-md:[&>td:empty]:hidden`) — Below 768 px, an empty phone or city cell gets `display: none`, which removes it from the accessibility tree. The row then has 3 cells under 4 column headers. Evidence: at 390 px, the accessibility snapshot of « Anaïs Bernard » (no phone) is `cell "Anaïs Bernard"`, `cell "client-demo-012@example.com"`, `cell "Chambéry"`, so a screen reader that navigates the table reads « Chambéry » under the « Téléphone » header. This goes against what the plan's risk (1) set out to protect (explicit table roles so the cards keep their table semantics), and it is a regression from the previous mobile table, where the empty cell stayed in place. Visual only on screen readers and only on narrow widths, with no data corrupted. Suggested fix: collapse the empty cell without removing it from the tree (for example `max-md:[&>td:empty]:py-0` on a `display: block` cell, which takes 0 height), then re-check the snapshot of a row with no phone. The implementer's `arbre-accessibilite-390.txt` only covers rows with every field filled. — **closed** by 461ad88. Evidence: the class is now `max-md:[&>td:empty]:py-0` (`tableau-clients.tsx:64`). My own Chromium accessibility snapshots at 390 light, 390 dark and 360 px show 4 cells under 4 column headers for « Anaïs Bernard » (no phone), with « Chambéry » in the 4th cell, and 4 cells for « Anaïs Guérin » (no phone, no city). Each empty cell collapses on screen, and the desktop is unchanged. This matches the implementer's `f1-arbre-sans-telephone-390-{light,dark}.txt` and `f1-journal.txt`.
- No new finding in the correction diff.

## Not verified
- Empty-list state (« Aucun client pour l'instant. ») and error state at 390 / 360 px: they cannot be reached read-only on `erp_demo` (125 clients; no input makes the read fail). They replace the table inside the card, so this change does not touch them. Human check: open `/clients` on an account with no clients, and stop the database to see the error, at 390 px in light and dark.
- The loading skeleton was not rendered by this review. I took the implementer's captures (`ecran-chargement-390/360-*.png`).
- Real screen readers (VoiceOver iOS, TalkBack): only Chromium's accessibility tree was read, before and after the F1 fix. How a real screen reader treats an empty `role="cell"` with no height (announced as « vide » or skipped) is unknown. Human check: on a phone, open `/clients?q=Bernard`, use VoiceOver table navigation on « Anaïs Bernard », and check that « Chambéry » is announced under « Ville ».
- Real touch devices and Safari / Firefox: only Chromium with an emulated touch tap. Human check: on a real phone, open Clients, scroll, and tap a card on its empty area.
- `e2e/clients.spec.ts` and the production build: they run at ship (`E2E stage: ship`; `Build stage: ship-if-route`, and no route moved).

## Verdict
Max severity: none
Ship allowed: yes
