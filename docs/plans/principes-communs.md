---
validated: yes
track: chore
---
# Plan — Chore principes-communs

Branch: `chore/principes-communs`

## Goal
Intégrer la « Règle 00 · Principes communs » du PO, adaptée au projet et à la méthode, et
la rendre vérifiable par une commande.

## Done when
- `.claude/rules/principes.md` existe, porte les §2 à §5 adaptés (SOLID avec `src/assemblage/`,
  limites chiffrées, anti-patterns, sobriété, nommage, commentaires), la non-régression
  réduite, et **aucune** mention d'`INTENT.md`, de « lot », d'agents `revue`/`conformite`/
  `non-regression` ; elle est indexée dans `AGENTS.local.md` avec les mêmes `paths`.
- `pnpm verifier` existe et passe (exit 0) ; elle enchaîne Biome, dependency-cruiser, jscpd
  et la recherche des désactivations et des noms interdits.
- **Chaque contrôle bloque une violation volontaire**, puis la violation est retirée :
  fichier > 250 lignes, fonction > 60 lignes, 4 paramètres, complexité cognitive > 10,
  duplication > 2 %, `@ts-ignore`, fichier `utils.ts`, import de `src/assemblage/` depuis
  `src/modules/`.
- Les 9 fichiers de `src/` et `e2e/` (hors `.gitkeep`, `favicon.ico`) commencent par une
  description de leur rôle en français.
- La création de la connexion unique à la base vit dans `src/assemblage/base.ts` ;
  `src/core/db/client.ts` ne lit plus l'environnement.
- ADR 010 écrit ; section « Principes de code » ajoutée à `docs/choix.md` ;
  `docs/architecture.md` cite `src/assemblage/`.

## Files
- `.gitignore` (ajout de `.worktrees/`)
- `.claude/rules/principes.md` (nouveau), `.claude/rules/core.md`, `.claude/rules/ecrans.md`
- `biome.json`, `.dependency-cruiser.cjs`, `.jscpd.json` (nouveau)
- `package.json`, `pnpm-lock.yaml` (jscpd en dépendance de développement, script `verifier`)
- `scripts/verifier-desactivations.mjs` (nouveau)
- `src/assemblage/base.ts` (nouveau), `src/core/db/client.ts`, `src/core/db/client.int.test.ts`,
  `src/core/db/schema.ts`, `src/core/env.ts`, `src/core/env.test.ts`, `src/app/layout.tsx`,
  `src/app/page.tsx`, `src/app/globals.css`, `e2e/accueil.spec.ts`
- `docs/decisions/010-principes-communs.md` (nouveau), `docs/choix.md`, `docs/architecture.md`
- `AGENTS.local.md`, `AGENTS.md` (reconstruit par `install.sh`)
- `docs/plans/principes-communs.md`

## Escalation check
- Code produit qui change un comportement : **non** — commentaires et déplacement de la
  création de la connexion, sans effet visible.
- Migration de schéma : non · Autorisation : non · Contrat d'API : non · Règle métier : non.
- Dépendance d'exécution ajoutée : **non** — jscpd est une dépendance de développement.

## Verification
Une fois chacun, après la dernière modification :
1. `pnpm verifier` → exit 0 ;
2. les 8 violations volontaires de « Done when », une par une → chacune refusée, puis retirée ;
3. `pnpm typecheck` → exit 0 ;
4. `pnpm vitest run src/core` (Docker démarré) → exit 0 : seuls `core` et le test
   d'intégration sont touchés ;
5. `bash D:/tools/zero-to-prod/install.sh --check` → exit 0 (index des zones cohérent).
Pas de build ni de test de bout en bout : aucune page ne change de rendu.

## Tasks (ordered)
1. [x] Ignorer `.worktrees/` ; ajouter jscpd et le script `pnpm verifier`.
2. [x] Configurer les limites Biome, `.jscpd.json` et la règle de frontière de `src/assemblage/`.
3. [x] Écrire `scripts/verifier-desactivations.mjs` (désactivations et noms interdits).
4. [x] Créer `src/assemblage/base.ts` ; `creerBase(url)` ne lit plus l'environnement ; adapter le test d'intégration.
5. [x] Ajouter la description en tête des 9 fichiers.
6. [x] Écrire `.claude/rules/principes.md`, ajuster `core.md` et `ecrans.md`, indexer dans `AGENTS.local.md`.
7. [x] Écrire l'ADR 010, la section de `docs/choix.md`, mettre à jour `docs/architecture.md`.
8. [x] Lancer `install.sh`, puis la vérification ci-dessus.
