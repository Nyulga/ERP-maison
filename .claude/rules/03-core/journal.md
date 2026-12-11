---
paths:
  - "**/src/core/**"
---
# Journal — un seul journal, maison, en JSON sur la console (ADR 015)

- Le journal de l'application est `src/core/journal.ts` (pas encore écrit).
- Une ligne = un objet JSON sur la console : niveau, message (en français), contexte.
- Jamais de secret, de jeton, de mot de passe ni de donnée client dans un message ou un
  contexte : un identifiant technique suffit.
- Aucune dépendance (pas de pino ni d'équivalent).

Anchor: docs/decisions/015-conventions-de-code.md (ancre de code posée par s02)
