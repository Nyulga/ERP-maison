# Corrective work — s18-fix-purge-connexion

Source: https://github.com/Nyulga/ERP-maison/issues/6
Source revision: 2026-12-11T17:29:43Z
Retrieved at: 2026-12-11T19:51:09Z

> Execution brief for a defect, not product perimeter and not an intent.
> The tracker remains authoritative. Missing or conflicting requirements need human triage.

## Defect
Constat F5 (mineur) de la revue de s01-connexion-equipe : les sessions expirées et les lignes
de `tentatives_connexion` ne sont jamais purgées ; ces tables grossissent sans limite.

Constaté en préparant la correction : `tentatives_connexion` ne porte **aucune date** du
dernier essai. Un compteur d'échecs ne repart à zéro que sur un verrou échu ou une connexion
réussie : 3 échecs un mois donné et 2 le mois suivant verrouillent l'identifiant.

**Décisions du PO (2026-12-11, dans la session, à reporter sur l'issue)** :
- la purge a lieu **à chaque connexion réussie** (ni tâche planifiée, ni script) ;
- le compteur d'échecs compte sur une **fenêtre de 15 minutes** : un dernier essai vieux de
  plus de 15 min, sans verrou en cours, ne compte plus. Cela demande une colonne « dernier
  essai », donc une migration.

## Acceptance criteria
- [ ] AC1 — Après une connexion réussie, les sessions expirées de l'entreprise du membre
  n'existent plus ; ses sessions valides et celles d'une autre entreprise restent.
- [ ] AC2 — Après une connexion réussie, les tentatives sans verrou en cours dont le dernier
  essai date de plus de 15 min n'existent plus ; celles d'un verrou en cours ou d'un essai
  récent restent.
- [ ] AC3 — Des échecs séparés de plus de 15 min ne s'additionnent pas : 4 échecs, puis
  15 min + 1 s, puis 1 échec, et le bon mot de passe est accepté.

## Complexity
3 — migration (une colonne), règle de sécurité de la connexion modifiée (fenêtre), écriture
de purge. Au-dessus de `Flow threshold: 2`, et migration : parcours `full`.

## Dependencies
s01-connexion-equipe, s17-fix-verrou-perpetuel (sur `dev`).

## Agentic notes
- Pas de production : aucune donnée réelle à migrer ; la colonne arrive avec une valeur par
  défaut.
- La fenêtre ne doit jamais remettre à zéro un **verrou en cours** (s01 AC7, s17).
- Tests figés touchés : le faux repository `equipe` (contrat élargi).
