# ADR 020 — Recherche par nom sans casse ni accents, par une colonne normalisée

- Status: accepted
- Date: 2026-12-11
- Scope: story s02-gerer-clients

## Context

Le PO veut que la recherche d'un client par nom (s02 AC4) ignore les majuscules **et les
accents** : « benoit » doit trouver « Benoît ». PostgreSQL ne le fait pas seul : `ILIKE`
ignore la casse, pas les accents. Les migrations sont générées par `drizzle-kit` et le
dossier `drizzle/` est protégé : aucune instruction SQL n'y est écrite à la main.

## Decision

Chaque client porte une colonne `nom_recherche` : son nom en minuscules et sans accents.
Elle est calculée par le module (une seule fonction, `normaliserPourRecherche`, dans
`src/core/`), à la création et à chaque modification. La saisie de recherche passe par la
même fonction. La recherche compare avec `LIKE`, paramétré, avec `%` et `_` échappés.

## Considered options

- **Extension `unaccent` de PostgreSQL** — rejetée : elle demande une instruction
  `CREATE EXTENSION` écrite à la main dans une migration (dossier protégé, migrations
  générées seulement), et des droits que la base gérée de production n'accorde pas
  forcément.
- **`ILIKE` seul** — rejetée : ne répond pas à la demande du PO sur les accents.
- **Normaliser à chaque lecture, en mémoire** — rejetée : oblige à lire tous les clients,
  contraire à la pagination (`base-et-performance`).

## Consequences

Plus simple : la migration reste générée ; la règle de normalisation est écrite une fois
et sert aux futurs modules (chantiers, produits).

Plus difficile : une colonne de plus à tenir à jour. Le repository est le seul à écrire
`nom_recherche`, toujours à partir du nom.

À surveiller : un client modifié en base sans passer par le module aurait une colonne
périmée ; aucune écriture hors du module n'est permise (`module-par-son-index`).
