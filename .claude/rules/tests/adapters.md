---
paths:
  - "**/src/app/**/*.test.ts"
  - "**/src/adapters/**/*.test.ts"
---
# Tests d'adaptateur — écrans, actions, routes (ADR 016)

## Fichiers couverts
Tests sous `src/app/` (actions serveur, routes, fonctions d'affichage) et `src/adapters/`.

## Ce qu'on teste, et comment
- **Composant** : seulement sa vraie logique conditionnelle, sortie dans une fonction pure
  `.ts` testée en tableau de cas ; sinon E2E + contrôle visuel. Pas de test de rendu.
- **Action** : son analyse de la saisie (`lireSaisie`, `src/app/(app)/clients/actions.ts`) est
  couverte par l'E2E ; une **conversion** (nombre, euros → centimes) se teste.
- « Un refus devient un 403 ou un message » se vérifie **une fois** pour l'appli (dès s16),
  jamais par rôle ni par règle.
- Un test d'authentification **par route** d'entrée externe (MCP, paiement).

## Ce qu'on n'y teste pas
- Pas de règle métier ni de refus par rôle : `services.md`, `autorisation.md`.
- Pas de rendu d'un écran : l'E2E de la story et le contrôle visuel (`UI check`).

## Exemple
`src/app/affichage.ts` (euros, pourcentages) n'a pas de test unitaire : couvert par
`e2e/connexion.spec.ts` (« AC1 — se connecter affiche le nom, le rôle et les réglages »).

- Rappels communs : critère = `it("AC<n> — …")` ; constat de revue = `it("F<n> — …")` ; un test figé ne se renomme jamais. Tests écrits avant le code, figés pendant le code. Budget : 25 tests par story (`Test budget`). Test focused : `pnpm vitest run {files}`.

Anchor: src/app/affichage.ts, src/app/(app)/clients/actions.ts
