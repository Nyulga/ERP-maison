---
paths:
  - "**/src/assemblage/session*.test.ts"
  - "**/src/modules/**/politique*.test.ts"
---
# Tests d'autorisation — la session et la matrice des rôles (ADR 016)

## Fichiers couverts
`session*.test.ts` dans `src/assemblage/` et `politique*.test.ts` dans un module.

## Ce qu'on teste, et comment
- **La matrice des rôles s'écrit une fois**, dans le test de la politique d'accès
  (`politique*.test.ts`), en tableau de cas `it.each` : rôle × action → autorisé ou refusé.
  Elle couvre aussi « administration réservée au chef » et « aucun outil d'administration par
  le MCP » (`strategie.md`, règle 22).
- Sans session valide (absente, inconnue, expirée), la lecture d'une donnée d'entreprise est
  refusée côté serveur : test sur la vraie base, `session.int.test.ts` (suit aussi
  `donnees.md`).
- Le rôle et l'entreprise viennent de la session relue en base, jamais d'une saisie.

## Ce qu'on n'y teste pas
- Pas de matrice dans un service : il appelle la politique, son test couvre sa règle métier
  (`services.md`).
- Pas de refus par rôle dans un adaptateur ni dans l'E2E (`adapters.md`, `e2e.md`).

## Exemple
`src/assemblage/session.int.test.ts` : « AC3 — sans session valide (absente, inconnue,
expirée), la lecture d'une donnée d'entreprise est refusée côté serveur ». Le test de la
politique (matrice) s'écrit à s16.

- Rappels communs : critère = `it("AC<n> — …")` ; constat de revue = `it("F<n> — …")` ; un test figé ne se renomme jamais. Tests écrits avant le code, figés pendant le code. Budget : 25 tests par story (`Test budget`). Test focused : `pnpm vitest run {files}`.

Anchor: src/assemblage/session.int.test.ts
