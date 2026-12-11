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
- **Le spec E2E d'une story passe au rouge une fois, avant le code** (décision du PO,
  2026-12-11, leçon ST-02) : en mode tests, après le commit des squelettes, l'implémenteur
  le lance **seul**, une fois, après `Sandbox reset`, sur le port de la story :
  `DATABASE_URL=<url erp_e2e> PORT=<port> pnpm test:e2e e2e/<parcours>.spec.ts`. Il doit
  échouer sur une **assertion** (élément ou texte attendu absent), jamais sur le serveur, la
  base ou l'installation ; l'échec (fichier:ligne, assertion) est consigné dans
  `docs/tests/<id>.md`, ligne du critère. Puis le spec est figé comme les autres. Le passage
  vert reste celui du ship (`E2E stage: ship`) : l'E2E ne tourne jamais dans la boucle du
  code. Écart assumé à `testing-doctrine` (« E2E once, at ship ») : chez nous un spec coûte
  environ 10 s, et seul un passage rouge prouve qu'il ne reste pas vert sur une page vide.
- Un test d'acceptation porte le critère dans son nom : `it("AC3 — …")`.
- Lancer seulement certains fichiers : `pnpm vitest run <fichiers>`.

Anchor: src/core/env.test.ts, e2e/accueil.spec.ts
