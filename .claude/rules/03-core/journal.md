---
paths:
  - "**/src/core/**"
---
# Journal — un seul journal, maison, en JSON sur la console (ADR 015)

- Le journal de l'application est `creerJournal()` de `src/core/journal.ts`.
- Une ligne = un objet JSON sur la console : niveau, message (en français), contexte.
- Jamais de secret, de jeton, de mot de passe ni de donnée client dans un message ou un
  contexte : un identifiant technique suffit.
- Aucune dépendance (pas de pino ni d'équivalent).

Anchor: src/core/journal.ts
