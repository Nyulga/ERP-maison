---
paths:
  - "**/src/**/*.test.ts"
  - "**/e2e/**"
---
# Tests — où vit chaque test et comment il se lance

- Unitaire (service, fonction pure) : `<fichier>.test.ts` à côté du fichier testé.
- Accès aux données sur la vraie base : `<fichier>.int.test.ts`, à côté du repository ;
  il lit `DATABASE_URL_TEST` (`.env.local`) et exige `docker compose up -d`.
- Parcours de bout en bout : `e2e/<parcours>.spec.ts`, Playwright, sur `PORT` (3000 par
  défaut, le port de la story dans un worktree).
- L'installation commune de l'e2e (entreprise et chef fictifs) vit dans
  `e2e/installation.setup.ts`, compte dans `e2e/compte-e2e.ts` : un spec n'installe rien.
- Un test d'acceptation porte le critère dans son nom : `it("AC3 — …")`.
- Lancer seulement certains fichiers : `pnpm vitest run <fichiers>`.

Anchor: src/core/env.test.ts, e2e/accueil.spec.ts
