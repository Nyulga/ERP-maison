---
validated: yes
track: chore
---
# Plan — Chore rules-par-couche

Branch: `chore/rules-par-couche`

## Goal
Cours AG-99 : ranger les rules par couche de notre structure, écrire `RULES-INDEX.md`, et
une rule pour chaque piste qui concerne le projet, d'après les décisions du PO du 2026-12-11.

## Done when
1. `.claude/rules/` rangé en sous-dossiers : `00-general/principes.md`, `01-ecrans/`,
   `02-modules/`, `03-core/`, `tests/` (pas de `04-adapters/` : aucune décision ni aucun
   code pour l'instant, noté dans l'index). Contenu des 4 rules existantes inchangé hors
   déplacement et renvois.
2. Nouvelles rules, chacune de quelques lignes impératives, limitée à des chemins qui
   existent, avec une ligne `Anchor:` (un fichier réel ; à défaut l'ADR 015, et la mention
   « ancre de code posée par s02 ») :
   - `01-ecrans/flux-et-formulaires.md` (`**/src/app/**`) : lecture par la page serveur qui
     appelle l'`index.ts` d'un module ; écriture par formulaire → action serveur → service ;
     routes HTTP seulement `src/app/api/mcp/` (s12) et `src/app/api/paiement/` (s15) ;
     **aucun cache** (rendu dynamique, pas de `"use cache"`) ; **routes en français, au
     pluriel** (`/clients`, `/clients/[id]`, `/chantiers`, `/devis/[id]`, `/catalogue`,
     `/equipe`, `/reglages`), techniques sous `/api/` ; l'action serveur transforme le
     résultat d'erreur du service en message par champ.
   - `02-modules/validation-et-erreurs.md` (`**/src/modules/**`) : schéma Zod dans
     `<domaine>.validation.ts`, appelé **par le service** (écran et MCP partagent la même
     validation) ; un refus métier renvoie `{ ok: false, erreur: { code, message, champs? } }`,
     un succès `{ ok: true, valeur }` ; exception seulement pour l'imprévu (base injoignable).
   - `03-core/journal.md` (`**/src/core/**`) : le futur `src/core/journal.ts` écrit du JSON
     sur la console (niveau, message, contexte) ; jamais de secret, de jeton, de mot de passe
     ni de donnée client ; aucune dépendance. **Aucun code créé par ce chore.**
3. `.claude/rules/RULES-INDEX.md` : pour chaque rule, ce qu'elle couvre, ses chemins et
   **quand la lire** ; renvoi au tableau « Zone rules » d'`AGENTS.local.md` (source de la
   méthode) ; et la grille des pistes du cours : couverte (par quelle rule) · à poser par
   s01/s02 (accès aux données, repository, adapter, autorisation — décidés par ADR 002, 008,
   010) · à venir DS-04 (layouts, gabarits) · non concerné (traductions : produit en français
   seulement). Chaque piste du cours a une ligne.
4. `AGENTS.local.md`, « Zone rules » : chemins de fichiers mis à jour, nouvelles rules
   ajoutées, mêmes `paths` que les frontmatters ; « ADR 001 à 015 ».
5. ADR 015 « Conventions de code : flux, validation, erreurs, journal, cache, routes »
   (options considérées et rejetées pour chaque décision du PO).
6. Les renvois aux anciens chemins (`.claude/rules/core.md`…) sont corrigés partout
   (`grep -rn "rules/\(core\|ecrans\|principes\|tests\)\.md"` ne renvoie que les nouveaux).

## Files
`.claude/rules/**` (déplacements, nouvelles rules, `RULES-INDEX.md`),
`docs/decisions/015-conventions-de-code.md` (nouveau), `AGENTS.local.md`, `AGENTS.md`
(reconstruit), fichiers de `docs/` ou `scripts/` qui citent un ancien chemin de rule (à
lister dans le rapport), `docs/plans/rules-par-couche.md`.

## Escalation check
Code produit : non (aucun fichier de `src/` créé ni modifié) · migration : non ·
autorisation : non · contrat d'API : non · règle métier : non · dépendance : non.

## Verification
Une fois : `bash D:/tools/zero-to-prod/install.sh --target claude` puis `--check` → aucun
message sur l'index des zones (les 32 fichiers « modifiés localement » en fins de ligne
seules sont connus et hors sujet) ; chaque `paths:` correspond à au moins un dossier
existant ; chaque `Anchor:` existe ; le grep du point 6 ; `pnpm verifier` → 0 ; commit
passé par les hooks Husky.

## Tasks (ordered)
1. [x] Déplacer les 4 rules, corriger les renvois.
2. [x] Écrire les 3 nouvelles rules et l'ADR 015.
3. [x] Écrire `RULES-INDEX.md` ; mettre à jour `AGENTS.local.md` ; `install.sh`.
4. [x] Vérification, commit.

## Extension validée par le PO (2026-12-11)

Dix règles de plus, même chore, un second commit. Chaque règle : quelques lignes
impératives en français, `paths:` en `**/` sur des chemins qui existent, une ligne
`Anchor:` (fichier réel, sinon l'ADR qui décide et « ancre de code posée par sXX »), rien
de ce que disent déjà AGENTS.md, le skill `testing-doctrine` ou une règle existante (on y
renvoie). Aucun fichier de `src/` touché.

### Done when (suite)
7. `tests/tests-par-couche.md` (`**/src/**/*.test.ts`, `**/e2e/**`) : une règle métier
   testée une fois, à sa couche ; service avec un faux repository en mémoire ; repository
   sur la vraie base de test, transaction annulée, cas « autre entreprise » ; calculs purs
   en tableau de cas ; écrans et actions par l'e2e de la story.
8. `tests/donnees-de-test.md` (mêmes chemins) : fabriques par domaine, pas d'aléatoire,
   horloge injectée, aucune donnée personnelle réelle, chaque test crée ses données.
9. `securite/cloisonnement-et-roles.md` (`**/src/modules/**`, `**/src/core/**`,
   `**/src/app/**`) : entreprise de la session, rôle vérifié côté serveur (ADR 002).
10. `securite/entrees-et-sorties.md` (`**/src/**`) : Zod à chaque entrée, pas de SQL
    concaténé, pas de `dangerouslySetInnerHTML`, document client sans prix d'achat ni
    marge (s07 AC2), erreur affichée sans détail interne.
11. `securite/secrets-et-donnees-sensibles.md` (`**/src/**`) : `server-only`, pas de
    secret en `NEXT_PUBLIC_*`, rien de sensible renvoyé au client ni journalisé.
12. `securite/sessions-et-jetons.md` (`**/src/core/**`, `**/src/modules/equipe/**`) :
    ADR 001 et 006 ; limitation des essais décidée par s01 ou s16.
13. `securite/points-d-entree-externes.md` (`**/src/app/api/**`, ou `**/src/app/**`
    limité à `api/` si aucun fichier suivi n'y correspond) : authentifier d'abord,
    idempotence, trace, rien de révélé.
14. `02-modules/montants-et-dates.md` (`**/src/modules/**`, `**/src/core/**`) : centimes
    entiers, un seul arrondi, unités explicites, UTC stocké, Europe/Paris affiché,
    horloge injectée.
15. `02-modules/base-et-performance.md` (`**/src/modules/**`, `**/src/core/db/**`) : pas
    de N+1, listes paginées, index entreprise et clés étrangères, transaction pour
    plusieurs écritures (s13 AC6), migration destructive en deux livraisons.
16. `01-ecrans/formulaires-accessibles.md` (`**/src/app/**`) : label, erreur reliée
    (`aria-describedby`) et annoncée, clavier, champs obligatoires marqués (DS-05 plus
    tard).
17. `RULES-INDEX.md` : chaque nouvelle règle (couvre, chemins, quand la lire) et une ligne
    « Hors rules, notés » (en-têtes HTTP de sécurité → `next.config.ts` et chore de
    déploiement ; audit des dépendances → CI, jalon 05). « Zone rules »
    d'`AGENTS.local.md` à jour (mêmes `paths`), `install.sh` relancé.
18. ADR 016 « Règles de sécurité, de tests et de qualité » (options considérées et
    rejetées quand il y en a).

### Files (suite)
`.claude/rules/tests/{tests-par-couche,donnees-de-test}.md`,
`.claude/rules/securite/{cloisonnement-et-roles,entrees-et-sorties,secrets-et-donnees-sensibles,sessions-et-jetons,points-d-entree-externes}.md`,
`.claude/rules/02-modules/{montants-et-dates,base-et-performance}.md`,
`.claude/rules/01-ecrans/formulaires-accessibles.md`, `.claude/rules/RULES-INDEX.md`,
`docs/decisions/016-regles-securite-tests-qualite.md` (nouveau), `AGENTS.local.md`,
`AGENTS.md` (reconstruit), `docs/plans/rules-par-couche.md`.

### Verification (suite)
Une fois : `install.sh --target claude` puis `--check` sans message sur l'index ; chaque
`paths:` correspond à un fichier suivi ; chaque `Anchor:` existe ; `pnpm verifier` → 0 ;
commit passé par les hooks Husky.

### Tasks (suite)
5. [x] Écrire les 2 règles de tests.
6. [x] Écrire les 5 règles de sécurité.
7. [x] Écrire les 3 règles de qualité et de performance.
8. [x] ADR 016, `RULES-INDEX.md`, `AGENTS.local.md`, `install.sh`.
9. [x] Vérification, commit.
