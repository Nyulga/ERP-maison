---
validated: yes
track: chore
---
# Plan — Chore pistes-tests

Branch: `chore/pistes-tests`

## Goal
Leçon ST-99, « pour aller plus loin » : ajouter à la stratégie de tests trois pistes choisies par
le PO (2026-12-11) — **sécurité**, **migrations**, **tests instables** — chacune avec une rule de
test, sans nouvel outil. Accessibilité et mutation : issue #10, après le design system.

## Done when
- **3 rules** dans `.claude/rules/tests/` : `securite.md`, `migrations.md`, `instables.md` —
  chacune : chemins (`paths`), ce qu'on teste et comment, ce qu'on n'y teste pas, un exemple réel ;
  listées dans `RULES-INDEX.md` et la table « Zone rules » d'`AGENTS.local.md`.
- **Sécurité** : la rule recense ce qui est déjà prouvé (cloisonnement, sessions, verrou, jetons à
  venir) et les tests manquants sont ajoutés, au plus 3, nommés `S<n> — …` :
  - S1 — `lireClient` et `modifierClient` avec l'identifiant d'un client **d'une autre entreprise**
    → introuvable, rien de modifié (si `clients-chantiers.repository.int.test.ts` ne couvre pas déjà
    la lecture : vérifier avant d'écrire) ;
  - S2 — une saisie piégée (`'`, `--`, `;`, `%`, `_`) dans la recherche et dans la fiche : stockée
    telle quelle, relue à l'identique, aucune erreur SQL ;
  - S3 — un cookie de session falsifié (jeton au bon format, inconnu) ne donne aucun accès (si
    `session.int.test.ts` AC3 ne le couvre pas déjà : vérifier avant d'écrire).
  Chaque test ajouté est **prouvé par neutralisation** (le code existe déjà) : une ligne retirée →
  au moins un rouge → restauré, `git diff` vide ; noté dans `strategie.md`.
- **Migrations** : un script `scripts/verifier-migrations.ts` (commande `Test migrations`) qui
  (1) crée une base locale jetable `erp_migrations` (garde `lireUrlBaseLocale`, `scripts/base-locale.ts`),
  applique **toutes** les migrations depuis zéro, puis la supprime ; (2) détecte un **schéma sans
  migration** : `drizzle-kit generate --dialect postgresql --schema ./src/assemblage/schema.ts
  --out <copie temporaire de drizzle/>` ne doit rien générer. Preuve : une colonne ajoutée au schéma
  sans migration (changement temporaire, restauré) → la commande sort ≠ 0 ; état normal → 0.
- **Tests instables** : commande `Test flaky` = `pnpm exec vitest run --repeats 4` (chaque test
  5 fois) et, pour l'E2E, **3 passages complets de la suite, chacun précédé d'un `Sandbox reset`**
  (amendement du PO, 2026-12-11 : `--repeat-each=3` sur une même base donne un faux rouge de
  données — `clients.spec.ts` recrée le même client) ; script `scripts/chercher-tests-instables.ts`
  (ajouté à la liste des fichiers), garde `erp_e2e` locale. La rule dit quoi faire d'un test
  instable (jamais de `retries` pour le masquer, jamais `.skip` : le réparer ou ouvrir une issue).
  Les deux commandes lancées une fois : code 0.
- `AGENTS.local.md`, « Project commands » : `Test migrations`, `Test flaky` ; `strategie.md` : les
  trois pistes ajoutées (règles protégées et « Données de test »).

## Files
`.claude/rules/tests/{securite,migrations,instables}.md`, `.claude/rules/RULES-INDEX.md`,
`.claude/rules/tests/strategie.md`, `AGENTS.local.md`, `scripts/verifier-migrations.ts`,
tests de sécurité dans les fichiers existants `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts`
et `src/assemblage/session.int.test.ts` **seulement par ajout** (aucune assertion existante modifiée)
ou un nouveau `src/modules/clients-chantiers/securite.repository.int.test.ts`.

## Escalation check
Code produit qui change de comportement : non (tests, scripts, docs) · migration : non (le script
vérifie, n'en crée aucune) · autorisation : non (on prouve l'existant) · contrat d'API : non ·
règle métier : non · dépendance : non (Vitest, Playwright, drizzle-kit déjà installés).

## Verification
Une fois : chaque nouveau test vert puis rouge par neutralisation puis restauré ; `Test migrations`
à 0, puis ≠ 0 avec une colonne sans migration (restaurée) ; `Test flaky` (unitaire + intégration, et
E2E après `Sandbox reset`) à 0. Le hook de commit lance `pnpm verifier` et `pnpm typecheck`.

## Tasks (ordered)
1. [x] Rule et tests de sécurité (vérifier l'existant d'abord), neutralisations notées.
2. [x] Script et rule des migrations, preuve rouge/vert.
3. [x] Rule et commande des tests instables, lancées une fois.
4. [x] `AGENTS.local.md`, `RULES-INDEX.md`, `strategie.md`.
5. [x] Vérification ; commit `test: pistes sécurité, migrations et tests instables (ST-99)`.
