---
paths:
  - "**/src/app/**"
---
# Écrans — la porte « écrans » de Next.js : pages et actions serveur

- Une page ou une action serveur est mince : elle lit la saisie, appelle une fonction
  exportée par `src/modules/<domaine>/index.ts`, puis affiche le résultat.
- Aucune règle métier, aucun import de `src/core/db/` ni d'un `*.repository.ts` ici :
  règle `ecrans-sans-base` de `.dependency-cruiser.cjs` (« Passe par un service. »).
- Les dépendances d'un service (la base, un adaptateur) viennent de `src/assemblage/`,
  seul endroit où elles sont créées ; une page ne crée jamais sa propre connexion (ADR 010).
- Une page importe un service déjà assemblé, jamais `src/assemblage/base.ts`, `pg` ni
  `drizzle-orm` : règle `ecrans-sans-connexion` (ADR 012).
- Tout texte affiché est en français ; le `<html>` reste `lang="fr"`.
- Une donnée réservée au bureau (prix d'achat, marge) n'est jamais passée à un composant
  `"use client"` qui n'en a pas besoin.

Anchor: src/app/(app)/page.tsx, src/app/(app)/layout.tsx
