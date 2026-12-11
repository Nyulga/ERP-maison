---
paths:
  - "**/src/app/**"
---
# Formulaires accessibles — utilisables par tous, au clavier (ADR 016)

- Chaque champ a un `<label>` qui lui est relié.
- L'erreur d'un champ lui est reliée (`aria-describedby`) et annoncée (`aria-live` ou
  `role="alert"`), en français.
- Tout le formulaire s'utilise au clavier, dans l'ordre de lecture.
- Les champs obligatoires sont marqués, visiblement et pour les lecteurs d'écran
  (`required`).
- Le détail visuel (composants, styles) viendra du design system (DS-05).

Anchor: docs/decisions/016-regles-securite-tests-qualite.md (ancre de code posée par s02)
