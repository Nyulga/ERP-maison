---
paths:
  - "**/src/core/**"
---
# Core — la couche commune : environnement, base, plus tard session, cloisonnement, trace

- Un fichier par responsabilité, nommé en français (`env.ts`, `db/client.ts`) ; une
  table de module ne vit jamais ici : `db/schema.ts` ne fait que réexporter les
  `<domaine>.schema.ts`.
- N'importe jamais `src/modules/`, `src/app/`, `src/adapters/` ni `src/assemblage/`
  (`pnpm boundaries`).
- Fabrique sans instancier : `db/client.ts` crée une connexion à partir de l'URL qu'il
  reçoit ; l'instance unique de l'application vit dans `src/assemblage/base.ts` (ADR 010).
- Seul `lireEnvironnement()` lit `process.env` ; tout autre code reçoit ses valeurs de lui.
- Une configuration ou une entrée invalide lève une `Error` au message en français ; une
  saisie utilisateur se valide avec Zod.

Anchor: src/core/env.ts
