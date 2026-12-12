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
- Le détail visuel vient du design system : `ChampFormulaire` et le gabarit Formulaire
  (`implementation-ui.md`, `layout-gabarits.md`).

Anchor: src/app/(app)/clients/formulaire-client.tsx
