---
validated: yes
track: chore
---
# Plan — Chore rules-tests-par-couche

Branch: `chore/rules-tests-par-couche`

## Goal
Leçon ST-03 : une rule de test par couche dans `.claude/rules/tests/`, en appliquant la
proposition validée par le PO et les 9 corrections du second avis (2026-12-11) ; supprimer
`tests-par-couche.md`, qui ferait doublon.

## Done when
- 5 fichiers existent : `autorisation.md`, `services.md`, `donnees.md`, `adapters.md`, `e2e.md`,
  chacun avec un frontmatter `paths` (voir ci-dessous) et 4 sections : fichiers couverts, ce
  qu'on teste et comment, ce qu'on n'y teste pas (et quelle couche s'en charge), un exemple
  tiré du code (chemin réel et nom de test réel).
- Chaque rule porte les rappels communs : nom `AC<n> — …` pour un critère, `F<n> — …` pour un
  constat de revue, jamais renommer un test figé ; tests écrits avant le code, figés pendant le
  code ; budget 25 (`Test budget`) ; Test focused `pnpm vitest run {files}` (E2E :
  `DATABASE_URL=<url erp_e2e> PORT=<port> pnpm test:e2e e2e/<parcours>.spec.ts`, après
  `Sandbox reset`).
- Les 9 corrections sont présentes (une ligne vérifiable chacune) :
  1. `adapters.md` : « Composant : seulement sa vraie logique conditionnelle, sortie dans une
     fonction pure `.ts` testée en tableau de cas ; sinon E2E + contrôle visuel » (ex.
     `src/app/affichage.ts`, couvert par `e2e/connexion.spec.ts`) ;
  2. actions : leur parsing (`lireSaisie`, `src/app/clients/actions.ts`) couvert par l'E2E ; une
     conversion (nombre, euros → centimes) se teste ; « un refus devient un 403 ou un message »
     **une fois** pour l'appli (dès s16) ; un test d'authentification par route (MCP, paiement) ;
  3. `adapters.md` paths : `**/src/app/**/*.test.ts`, `**/src/adapters/**/*.test.ts` ;
  4. 1re ligne de `services.md` : « Un `*.int.test.ts` suit `donnees.md`, pas cette règle » ;
  5. nommage `AC<n> —` / `F<n> —` (ci-dessus) ;
  6. commande E2E complète (ci-dessus) ;
  7. `git grep -n "tests-par-couche" -- . ':!docs/' ':!AGENTS.md'` ne renvoie **rien** ;
  8. `donnees.md` garde « en appelant le repository directement » et « autre entreprise → refusé
     ou vide » ; `autorisation.md` : la matrice unique couvre aussi « aucun outil
     d'administration par le MCP » (`strategie.md`, ligne 22) ;
  9. `donnees.md` : « dans un module, un test qui touche la base se nomme
     `<x>.repository.int.test.ts` » ; le cas « autre entreprise » vaut pour les requêtes d'un
     repository.
  Mineur : `e2e.md` : le garde-fou `scripts/e2e/url-base-e2e.ts` ne se contourne jamais.
- `tests-par-couche.md` supprimé ; `RULES-INDEX.md` et la table « Zone rules » d'`AGENTS.local.md`
  listent les 5 rules avec les mêmes `paths`.

| Rule | paths |
|---|---|
| autorisation | `**/src/assemblage/session*.test.ts`, `**/src/modules/**/politique*.test.ts` |
| services | `**/src/modules/**/*.test.ts`, `**/src/core/**/*.test.ts` |
| donnees | `**/*.int.test.ts`, `**/src/core/db/test/**` |
| adapters | `**/src/app/**/*.test.ts`, `**/src/adapters/**/*.test.ts` |
| e2e | `**/e2e/**` |

## Files
- `.claude/rules/tests/{autorisation,services,donnees,adapters,e2e}.md` (nouveaux)
- `.claude/rules/tests/tests-par-couche.md` (supprimé, `git rm`)
- `.claude/rules/RULES-INDEX.md`, `.claude/rules/tests/strategie.md` (ligne 60), `AGENTS.local.md`
  (table « Zone rules »)
- Commentaires seulement : `src/core/db/test/transaction-annulee.ts:3`,
  `src/modules/clients-chantiers/test/faux-repository.ts:2`, `src/modules/equipe/test/faux-repository.ts:2`,
  `src/modules/equipe/compteur-echecs.repository.int.test.ts:7` (test figé : **accord du PO**).
- Hors liste, impossible ici : `AGENTS.md` (protégé, reconstruit par `install.sh`, absent de ce poste).

## Escalation check
Code qui change de comportement : non (markdown + 4 commentaires) · migration : non ·
autorisation : non · contrat d'API : non · règle métier : non · dépendance : non.

## Verification
Une fois : la commande `git grep` du point 7 (vide) ; `grep -c` des 4 sections dans chaque rule ;
`git diff dev -- src` ne montre que des lignes de commentaire. Le hook de commit lance
`pnpm verifier` et `pnpm typecheck`.

## Tasks (ordered)
1. [x] Écrire les 5 rules (contenu ci-dessus, exemples réels du code).
2. [x] `git rm .claude/rules/tests/tests-par-couche.md` ; corriger les renvois (règles, AGENTS.local.md, 4 commentaires).
3. [x] `RULES-INDEX.md` et `AGENTS.local.md` (« Zone rules »).
4. [x] Vérification ci-dessus ; commit `docs: une rule de test par couche (leçon ST-03)`.
