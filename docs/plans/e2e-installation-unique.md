---
validated: yes
track: chore
---
# Plan — Chore e2e-installation-unique

Branch: `chore/e2e-installation-unique`

## Goal
Les tests de bout en bout installent l'entreprise **une seule fois** pour toute la suite, pour
que `pnpm test:e2e` passe en entier (constat F1 de la revue de s02, décision du PO du
2026-12-11).

## Done when
- Après une seule remise à zéro (`Sandbox reset`), **un seul** `pnpm test:e2e` (sans filtre)
  passe : le setup + les 3 specs (`accueil`, `connexion`, `clients`), 0 échec.
- `scripts/installer.ts` n'est appelé que par `e2e/installation.setup.ts` :
  `grep -rn "installer.ts" e2e` → une seule ligne.
- Lancer un seul spec (`pnpm test:e2e e2e/clients.spec.ts`, comme au ship en
  `E2E scope: story`) déclenche aussi le setup et passe.
- Les assertions des deux parcours sont inchangées (AC1 de s01, AC1 de s02) : seuls changent la
  provenance du compte et la suppression du `beforeAll` d'installation.

## Files
- `playwright.config.ts` — **fichier protégé : modifié par le PO** (tâche 1), pas par l'agent.
- `e2e/installation.setup.ts` (nouveau) — garde `erp_e2e` (`lireUrlBaseE2e`) + installation.
- `e2e/compte-e2e.ts` (nouveau) — l'entreprise et le chef fictifs, partagés par les specs.
- `e2e/connexion.spec.ts`, `e2e/clients.spec.ts` — retirer le `beforeAll` d'installation,
  importer le compte partagé.
- `docs/tests/s01-connexion-equipe.md`, `docs/tests/s02-gerer-clients.md` — section « Lancer
  l'e2e » : une seule séquence, et note que ces specs figés ont été repris par ce chore après
  leur livraison.
- `.claude/rules/tests/tests.md` — une ligne : l'installation commune vit dans
  `e2e/installation.setup.ts`.

## Escalation check
- Code produit qui change de comportement : **non** (seuls `e2e/`, la config de test, des docs).
- Migration : non · Autorisation : non · Contrat d'API : non · Règle métier : non.
- Dépendance ajoutée ou mise à jour : non (projets `setup` + `dependencies` : Playwright installé).

## Verification
Une fois, à la fin, dans le worktree (base `erp_e2e`, port 3000 libre) :
1. `DATABASE_URL=postgres://erp:erp@localhost:5432/erp_e2e pnpm exec tsx scripts/reinitialiser-base-e2e.ts`
2. `DATABASE_URL=postgres://erp:erp@localhost:5432/erp_e2e pnpm test:e2e` → setup + 3 specs verts.
3. Reset, puis `DATABASE_URL=… PORT=3002 pnpm test:e2e e2e/clients.spec.ts` → setup + 1 spec vert.
4. `grep -rn "installer.ts" e2e` → une ligne.
C'est la suite e2e elle-même qui est l'objet du chore : la lancer est la seule preuve. Le hook
de commit lance `pnpm verifier` et `pnpm typecheck`.

## Tasks (ordered)
1. [x] **PO** : dans `playwright.config.ts`, remplacer la ligne `projects` par un projet
   `setup` (`testMatch: /.*\.setup\.ts/`) et `chromium` avec `dependencies: ["setup"]`
   (texte exact fourni par l'orchestrateur ; documentation Playwright « Project dependencies »).
2. [x] `e2e/compte-e2e.ts` : entreprise et chef fictifs (`example.com`, mot de passe ≥ 12).
3. [x] `e2e/installation.setup.ts` : `setup("installer l'entreprise de test", …)`, garde
   `lireUrlBaseE2e(process.env.DATABASE_URL)`, puis `execSync` de `scripts/installer.ts` avec le
   compte partagé.
4. [x] `connexion.spec.ts` et `clients.spec.ts` : sans `beforeAll` d'installation, compte importé
   de `compte-e2e.ts` ; les attentes qui citaient l'ancien nom (AC1 de s01 : nom du chef) lisent
   le compte partagé.
5. [x] Docs (`docs/tests/s01…`, `docs/tests/s02…`) et règle `tests.md`.
6. [x] Vérification ci-dessus, consignée dans `docs/verif/e2e-installation-unique.md`, puis un
   commit `test: installe l'entreprise e2e une seule fois`.
