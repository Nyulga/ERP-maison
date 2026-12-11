---
paths:
  - "**/src/app/**"
---
# Écrans — la porte « écrans » de Next.js : pages et actions serveur

- Une page ou une action serveur est mince : elle lit la saisie, appelle une fonction
  exportée par `src/modules/<domaine>/index.ts`, puis affiche le résultat.
- Aucune règle métier, aucun import de `src/core/db/` ni d'un `*.repository.ts` ici.
- Tout texte affiché est en français ; le `<html>` reste `lang="fr"`.
- Une donnée réservée au bureau (prix d'achat, marge) n'est jamais passée à un composant
  `"use client"` qui n'en a pas besoin.

Anchor: src/app/page.tsx
