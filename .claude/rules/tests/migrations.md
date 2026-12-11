---
paths:
  - "**/src/**/*.schema.ts"
  - "**/src/assemblage/schema.ts"
  - "**/scripts/verifier-migrations.ts"
---
# Tests des migrations — toutes rejouées depuis zéro, aucun schéma sans sa migration (ST-99)

## Fichiers couverts
Les tables (`<domaine>.schema.ts`, réexportées par `src/assemblage/schema.ts`), les migrations
de `drizzle/` (protégé : jamais écrit à la main) et leur contrôle,
`scripts/verifier-migrations.ts`.

## Ce qu'on teste, et comment
- Une commande, `Test migrations` : `pnpm exec tsx scripts/verifier-migrations.ts`
  (`docker compose up -d`). Deux contrôles, code 1 au premier écart :
  1. **Depuis zéro** : crée la base locale jetable `erp_migrations`, applique toutes les
     migrations du journal, vérifie qu'elles sont toutes enregistrées, puis supprime la base.
     URL : `DATABASE_URL_TEST` dont la base est remplacée par `erp_migrations` ; la garde de
     `scripts/base-locale.ts` refuse tout serveur non local.
  2. **Schéma sans migration** : `drizzle-kit generate` sur une copie temporaire de
     `drizzle/` ne doit produire aucun fichier.
- **Quand** : dans toute story ou chore qui touche un `*.schema.ts` ou `drizzle/`, une fois à
  la fin, avec la suite complète ; noté dans `docs/verif/<id>.md`.
- Une migration se crée par `pnpm db:generate`, se relit, se commite à part (conventions
  d'`AGENTS.local.md`) ; jamais `drizzle-kit push`.

## Ce qu'on n'y teste pas
- Le contenu métier d'une table : les tests du repository (`donnees.md`).
- Une migration qui supprime ou renomme une colonne : elle se découpe en deux livraisons
  (`base-et-performance.md`) ; aucun test ne remplace cette règle.
- Les données existantes de production : aucune base distante, jamais.

## Piège connu
`drizzle-kit generate` (0.31) **sort en code 0 même sur une erreur**, et colle le dossier
courant devant un `--out` absolu. Le script passe donc un chemin relatif et n'accepte le vert
que sur le message « No schema changes » : sans lui, il échoue (jamais un faux vert). Constaté
le 2026-12-11 : la première version répondait « aucune migration manquante » avec une colonne
ajoutée.

## Exemple
Preuve du 2026-12-11 : colonne `pays: text("pays")` ajoutée temporairement à
`clients-chantiers.schema.ts` → `Schéma modifié sans migration : drizzle-kit generate
produirait 0003_….sql`, code 1 ; schéma restauré (`git diff` vide) → 3 migrations appliquées
depuis zéro, aucune manquante, code 0.

Anchor: scripts/verifier-migrations.ts, scripts/base-locale.ts
