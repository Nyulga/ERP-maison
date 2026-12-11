---
paths:
  - "**/src/modules/**"
  - "**/src/core/db/**"
---
# Base et performance — des requêtes sobres et cohérentes (ADR 016)

- Jamais une requête dans une boucle (N+1) : une seule requête, jointe ou groupée.
- Toute liste est paginée.
- Dans `<domaine>.schema.ts`, un index sur la colonne de l'entreprise et sur chaque clé
  étrangère.
- Toute opération qui écrit plusieurs fois le fait dans **une** transaction : refusée,
  elle ne laisse aucune donnée partielle (s13 AC6).
- Une migration qui supprime ou renomme une colonne se découpe en deux livraisons :
  ajouter, puis retirer plus tard (`docs/deployment.md`).

Anchor: src/modules/clients-chantiers/clients-chantiers.repository.ts, src/modules/clients-chantiers/clients-chantiers.schema.ts
