---
paths:
  - "**/src/**/*.test.ts"
  - "**/e2e/**"
---
# Données de test — fabriquées, fixes, fictives (ADR 016)

- Une **fabrique par domaine** (`unClient()`, `unDevis()`…) renvoie un objet valide ; le
  test passe explicitement ce qui compte pour lui : `unClient({ email: "…" })`.
- Aucune donnée aléatoire : mêmes entrées, même résultat, à chaque lancement.
- Le temps vient d'une **horloge injectée** (`horloge`) ; jamais `new Date()` ni
  `Date.now()` dans un test.
- Aucune adresse e-mail réelle ni donnée personnelle réelle : domaine `example.com`, noms
  fictifs.
- Chaque test crée les données qu'il lit ; il ne dépend ni de l'ordre des tests ni de
  données laissées par un autre.
- L'emplacement des fabriques est fixé par s02.

Anchor: docs/decisions/016-regles-securite-tests-qualite.md (ancre de code posée par s02)
