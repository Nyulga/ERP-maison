---
paths:
  - "**/src/**"
---
# Secrets et données sensibles — rien ne sort du serveur (ADR 016)

- Tout module réservé au serveur (service, repository, couche commune, adaptateur,
  assemblage) commence par `import "server-only";`. Exceptions : les `*.schema.ts` et
  `src/assemblage/schema.ts`, lus par `drizzle-kit` hors de Next.js.
- `server-only` lève une erreur hors de Next.js : chaque fichier de test qui importe du
  code serveur commence par `vi.mock("server-only", () => ({}))` (`vitest.config.ts` ne
  change pas) ; un script qui l'importe se relance sous la condition `react-server`
  (`scripts/installer.ts`, ADR 018).
- Jamais un secret dans une variable `NEXT_PUBLIC_*` : elle part dans le navigateur.
- Jamais un mot de passe, un jeton ni une valeur de session, même haché, renvoyé au client
  ou écrit dans le journal.
- Jamais une donnée personnelle d'un client (nom, e-mail, téléphone, adresse) dans le
  journal : son identifiant suffit (`journal`).

Anchor: src/core/crypto/jeton.ts, scripts/installer.ts
