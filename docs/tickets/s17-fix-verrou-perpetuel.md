# Corrective work — s17-fix-verrou-perpetuel

Source: https://github.com/Nyulga/ERP-maison/issues/7
Source revision: 2026-12-11T18:09:10Z
Retrieved at: 2026-12-11T19:19:42Z

> Execution brief for a defect, not product perimeter and not an intent.
> The tracker remains authoritative. Missing or conflicting requirements need human triage.

## Defect
Constat F6 (majeur) de la revue de correction de s01-connexion-equipe
(`docs/reviews/s01-connexion-equipe.md`), à `src/modules/equipe/equipe.connexion.ts:49-52, 83-91, 123-124`.

**Observé** : si l'essai de rang 5 s'interrompt entre la réservation de son rang et l'écriture
du verrou (erreur de base, redémarrage, manque de mémoire), la ligne de `tentatives_connexion`
reste à 5 échecs ou plus, **sans verrou**. Chaque essai suivant réserve un rang > 5 et est
refusé sans vérification ; rien ne remet la ligne à zéro. L'identifiant est refusé **pour
toujours**, bon mot de passe compris.

**Attendu (s01 AC7)** : après 5 échecs, les essais sont refusés **15 minutes**, pas plus.

**Reproduction** (revue s01, « Not verified ») : sur `erp_test`, une ligne
`('x@example.com', 5, NULL)` dans `tentatives_connexion` ; une connexion avec le bon mot de
passe d'un membre `x@example.com` est refusée, et l'est encore 16 min plus tard.

**Correction proposée par le ticket** : dans la branche de refus au-delà du rang 5 sans
verrou, poser un verrou de 15 min par une écriture atomique conditionnelle
(`UPDATE … WHERE verrouille_jusqua IS NULL`), durée passée par le service ; écrire le verrou
du rang 5 avec la même condition.

## Acceptance criteria
- [ ] AC1 — Si l'essai de rang 5 s'interrompt avant d'écrire son verrou, l'essai suivant est
  refusé, et le bon mot de passe est accepté 15 min + 1 s après ce refus.

Dans le même ticket, sans critère testé (ils ne changent aucun comportement) :
- **F7 (mineur)** — compléter l'ADR 018 §5 avec la décision du PO (2026-12-11) : le rang est
  réservé avant la vérification ; au-delà du 5e essai d'une fenêtre, refus sans vérification,
  même avec le bon mot de passe.
- **F8 (mineur)** — `lireTentatives` n'a plus d'appelant en production : le retirer du contrat
  (règle `principes` §3), seul `compteur-echecs.repository.int.test.ts` s'en sert.

## Complexity
3 — sécurité de la connexion, écriture concurrente, sans migration ni écran (colonne
`verrouille_jusqua` existante). Au-dessus de `Flow threshold: 2` : parcours `full`.

## Dependencies
s01-connexion-equipe (livrée sur `dev`).

## Agentic notes
- Livrée avec s01 sur `dev` ; aucune production n'existe encore.
- Un verrou en cours n'est jamais prolongé par un refus : déjà tenu par le test figé AC7 de
  s01 (`equipe.service.test.ts`), à garder vert.
- F8 touche `compteur-echecs.repository.int.test.ts`, un test **figé** de s01 : retirer
  `lireTentatives` oblige à le modifier. À trancher au plan.
- Tickets voisins hors périmètre : #5 (clause entreprise de `lireSession` non testée),
  #6 (purge des sessions et tentatives).
