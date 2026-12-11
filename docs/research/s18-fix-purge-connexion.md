# Research — Story s18-fix-purge-connexion

Work source: `docs/tickets/s18-fix-purge-connexion.md` (issue #6, décisions du PO reportées en
commentaire de l'issue le 2026-12-11).

## The five structuring facts
1. **Migration : oui.** `tentatives_connexion` (`src/modules/equipe/equipe.schema.ts`) n'a que
   `email`, `echecs`, `verrouille_jusqua` : aucune date d'essai. La fenêtre de 15 min exige une
   colonne `dernier_essai` (timestamptz, non nulle, défaut `now()`), générée par
   `pnpm db:generate`.
2. **La fenêtre vit dans `reserverEssai`** (`equipe.repository.ts`, instruction unique
   `INSERT … ON CONFLICT DO UPDATE … RETURNING`, atomique depuis la revue F1 de s01) : le
   `CASE` qui remet le rang à 1 sur un verrou échu doit aussi le remettre à 1 quand
   `verrouille_jusqua IS NULL AND dernier_essai <= maintenant - 15 min`, et écrire
   `dernier_essai = maintenant` à chaque essai. Jamais de remise à zéro sous un verrou en cours.
3. **Le point de purge existe** : le chemin de succès de `seConnecter`
   (`equipe.connexion.ts`, `effacerTentatives` puis `ouvrirSession`). Il connaît l'entreprise
   du membre (`membre.entrepriseId`) et l'horloge injectée.
4. **Cloisonnement** : `sessions` porte `entreprise_id` (index `sessions_entreprise_idx`) —
   la purge des sessions se fait dans l'entreprise du membre (règle `cloisonnement-et-roles`).
   `tentatives_connexion` n'a **aucune** entreprise, par construction (ne pas révéler qu'un
   e-mail existe) : sa purge est globale à l'instance.
5. **Tests figés touchés** : le faux repository `equipe` (`test/faux-repository.ts`) doit
   tenir la fenêtre et la nouvelle méthode de purge ; le test de couche
   `compteur-echecs.repository.int.test.ts` prépare des lignes par insertion directe
   (`poserTentatives`) qui devra fournir `dernier_essai` si la colonne n'a pas de défaut.

## Target story
AC1 sessions expirées de l'entreprise purgées à la connexion ; AC2 tentatives périmées (sans
verrou en cours, dernier essai > 15 min) purgées à la connexion ; AC3 échecs séparés de plus de
15 min ne s'additionnent pas.

## Current state of the code
- `reserverEssai` (repository) : rang 1 sur verrou échu, sinon +1 ; verrou en cours renvoyé.
- `seConnecter` (service) : réserve, refuse sans vérifier au-delà du 5e ou sous verrou (pose le
  verrou s'il manque, s17), vérifie argon2, échec → verrou au rang 5, succès →
  `effacerTentatives` + `ouvrirSession`.
- Aucun code ne supprime une session expirée ; `lireSession` les refuse seulement.

## Anchor points
`equipe.schema.ts` (colonne), `equipe.repository.ts` (`reserverEssai`, nouvelle purge),
`equipe.types.ts` (contrat), `equipe.connexion.ts` (appel à la purge au succès),
`test/faux-repository.ts`, `drizzle/0002_*.sql` (généré).

## Verified APIs / functions
- `lt`, `lte`, `and`, `isNull`, `or`, `sql` — exportés par `drizzle-orm` (déjà importés en
  partie, `equipe.repository.ts:6`).
- `DUREE_VERROU_MS` (15 min) — `equipe.connexion.ts` ; à réutiliser pour la fenêtre plutôt que
  d'introduire une seconde constante égale.

## Traps & constraints
- s01 AC7 (5 échecs au même instant), s17 AC1 (verrou posé au refus) et le test de couche
  `reserverEssai` doivent rester verts : la fenêtre ne s'applique **jamais** sous un verrou en
  cours, et un verrou échu garde sa remise à 1.
- La purge ne doit pas supprimer la session qui vient d'être créée (ordre : purger avant
  d'ouvrir la nouvelle session).
- Purge et ouverture de session : une erreur de base pendant la purge fait échouer la
  connexion (exception, comme toute panne de base) — pas de refus métier.
- Migration : `drizzle/` est protégé ; seule `pnpm db:generate` l'écrit ; appliquer sur `erp`
  et `erp_test`.

## Open questions
- Aucune bloquante : périmètre de la purge des sessions (l'entreprise du membre) et des
  tentatives (instance entière) proposé au plan, à valider par le PO.

## Real complexity
**3** : une migration d'une colonne, une règle de sécurité modifiée sous atomicité, une purge.
