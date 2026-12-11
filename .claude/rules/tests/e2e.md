---
paths:
  - "**/e2e/**"
---
# Tests de bout en bout — un scénario par story (ADR 016)

## Fichiers couverts
`e2e/<parcours>.spec.ts`, `e2e/installation.setup.ts`, `e2e/compte-e2e.ts` (Playwright, Chromium).

## Ce qu'on teste, et comment
- **Un spec, un scénario par story**, pour ce que les tests unitaires ne voient pas (effet écrit
  dans une transaction, parcours réel). Il asserte un **effet** : URL atteinte, ligne relue.
- Sélection par rôle accessible ou `data-testid`, jamais par un libellé qui peut changer.
- Rouge une fois avant le code, sur une assertion (`tests.md`) ; vert au ship.
- Commande : `DATABASE_URL=<url erp_e2e> PORT=<port> pnpm test:e2e e2e/<parcours>.spec.ts`,
  après `Sandbox reset`. Le garde-fou `scripts/e2e/url-base-e2e.ts` ne se contourne jamais.

## Ce qu'on n'y teste pas
- Pas de matrice (rôles, écrans, navigateurs) : `autorisation.md`, contrôle visuel.
- Pas de simple affichage d'un titre ou d'un bouton ; pas de règle déjà testée plus bas.

## Exemple
`e2e/clients.spec.ts` : « AC1 — créer un client l'affiche dans la liste ».

- Rappels communs : critère = `it("AC<n> — …")` ; constat de revue = `it("F<n> — …")` ; un test figé ne se renomme jamais. Tests écrits avant le code, figés pendant le code. Budget : 25 tests par story (`Test budget`). Test focused : `pnpm vitest run {files}`.

Anchor: e2e/clients.spec.ts, e2e/connexion.spec.ts
