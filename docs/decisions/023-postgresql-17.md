# ADR 023 — Base locale de développement et de test en PostgreSQL 17

- Status: accepted (précise l'ADR 003, qui reste inchangé : PostgreSQL, Drizzle, migrations)
- Date: 2026-12-11
- Scope: chore socle-tests (leçon ST-04)

## Context

Le conteneur local (`docker-compose.yml`) tournait en PostgreSQL 18, monté sur
`/var/lib/postgresql`. Le PO a décidé, en validant le plan du chore `socle-tests`, de fixer la
base locale — développement, `erp_test` pour l'intégration, `erp_e2e` pour le bout en bout —
en PostgreSQL 17. Les fichiers d'une base d'une version majeure ne sont pas lisibles par une
autre : le volume de la 18 ne peut pas servir à la 17.

## Decision

1. **Image `postgres:17`** dans `docker-compose.yml`.
2. **Volume neuf `erp-postgres-17`, monté sur `/var/lib/postgresql/data`**, le dossier où
   l'image 17 range ses données. L'ancien volume `erp-postgres` (18) n'est ni lu ni effacé par
   ce changement.
3. **La bascule du conteneur se fait après la fusion, avec le PO** : arrêter le conteneur 18,
   démarrer le 17 (`docker compose up -d`), qui crée `erp` et `erp_test`
   (`docker/postgres-init/`), puis remettre `erp_test` (`scripts/reinitialiser-base-test.ts`)
   et `erp_e2e` (`scripts/reinitialiser-base-e2e.ts`) à zéro. Les données locales de la 18 ne
   sont pas migrées : ce sont des données de test, recréées par les scripts.

## Considered options

- **Rester en 18** — rejetée par le PO (décision du plan `socle-tests`).
- **Réutiliser le volume `erp-postgres`** — rejetée : un dossier de données de la 18 n'est pas
  lisible par la 17, le conteneur refuserait de démarrer.
- **Migrer les données locales (`pg_dump` puis restauration)** — rejetée : la base locale ne
  contient que des données de test, que les scripts de remise à zéro recréent.

## Consequences

- Après la bascule, tout poste doit recréer ses bases locales ; aucune donnée locale n'est
  conservée.
- L'ancien volume `erp-postgres` reste sur le poste jusqu'à ce que le PO le supprime.
- Non vérifié ici : la version du PostgreSQL géré de production (Scaleway, ADR 009), qui reste
  à aligner au moment de créer l'environnement (`docs/deployment.md`).
