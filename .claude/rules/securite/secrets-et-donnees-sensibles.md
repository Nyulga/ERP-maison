---
paths:
  - "**/src/**"
---
# Secrets et données sensibles — rien ne sort du serveur (ADR 016)

- Tout module réservé au serveur (service, repository, couche commune, adaptateur,
  assemblage) commence par `import "server-only";`. Exceptions : les `*.schema.ts` et
  `src/core/db/schema.ts`, lus par `drizzle-kit` hors de Next.js.
- `server-only` n'est pas encore résolu par Vitest (paquet non installé, le paquet NPM
  lève une erreur hors de Next.js) : la première story qui l'applique le rend résoluble
  dans son plan ; d'ici là, ne pas l'ajouter aux fichiers existants.
- Jamais un secret dans une variable `NEXT_PUBLIC_*` : elle part dans le navigateur.
- Jamais un mot de passe, un jeton ni une valeur de session, même haché, renvoyé au client
  ou écrit dans le journal.
- Jamais une donnée personnelle d'un client (nom, e-mail, téléphone, adresse) dans le
  journal : son identifiant suffit (`journal`).

Anchor: docs/decisions/016-regles-securite-tests-qualite.md (ancre de code posée par s01)
