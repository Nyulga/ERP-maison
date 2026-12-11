---
paths:
  - "**/src/**"
---
# Entrées et sorties — rien de non validé n'entre, rien d'interne ne sort (ADR 016)

- Toute entrée (action serveur, route, outil MCP) passe par le schéma Zod du module
  (`<domaine>.validation.ts`) avant toute logique métier ; c'est le service qui l'appelle
  (ADR 015, `validation-et-erreurs`). Aucune donnée non validée n'atteint un repository.
- Jamais de SQL construit par concaténation : le constructeur de requêtes de Drizzle, ou le
  gabarit `sql` de `drizzle-orm`, seulement.
- Jamais `dangerouslySetInnerHTML`.
- Un document destiné au client (PDF, e-mail) se construit à partir d'un objet de vue
  explicite, sans prix d'achat ni marge (s07 AC2) ; jamais à partir de l'objet devis
  complet.
- Une erreur montrée à un utilisateur ne révèle rien d'interne : ni pile d'appels, ni SQL,
  ni chemin de fichier.

Anchor: docs/decisions/016-regles-securite-tests-qualite.md (ancre de code posée par s02)
