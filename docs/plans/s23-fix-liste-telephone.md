---
validated: yes
track: flow
---
# Plan — Story s23-fix-liste-telephone (flow)

Branch: `feature/s23-fix-liste-telephone`

## Target story
Ticket `docs/tickets/s23-fix-liste-telephone.md` (issue #16). Sur téléphone, la liste des
clients se lit en fiches empilées, sans défilement de côté ; sur ordinateur, le tableau reste.
- AC1 — À 390 px, chaque client en fiche : avatar et nom en évidence, puis e-mail, téléphone,
  ville ; toucher la fiche ouvre le client.
- AC2 — À 390 et 360 px, clair et sombre, ni la liste ni la page ne défilent de côté.
- AC3 — À 1440 px, le tableau est inchangé.
- AC4 — À 390 px, chargement (esquisse en fiches), vide, sans résultat, erreur et pagination
  restent lisibles et cohérents.

## Verified facts
- **Prémisse vérifiée** : le défilement vient de `min-w-xl` (576 px) sur la `<table>` et de
  `overflow-x-auto` sur son conteneur, `src/components/ui/table.tsx:17` et `:22`. C'est la
  règle écrite : `docs/design-system.md:175` (« tableaux d'au moins 576 px qui défilent de côté
  dans leur carte ») et le commentaire `src/components/ui/table.tsx:10-11`.
- Le nom garde `min-w-60` « sur téléphone, où le tableau défile de côté »,
  `src/components/blocs/tableau-clients.tsx:97-103`.
- `Table` est utilisé par deux blocs seulement : `src/components/blocs/tableau-clients.tsx` et
  `src/components/blocs/tableau-lignes-devis.tsx` (grep `@/components/ui/table`). Le second ne
  doit pas changer : la variante est **optionnelle**.
- La ligne entière est déjà cliquable : lien du nom étiré par `after:absolute after:inset-0`
  sur une ligne `relative`, `tableau-clients.tsx:113` et `:149`.
- Esquisse de chargement : `TableauClientsEsquisse`, mêmes colonnes, `tableau-clients.tsx:203-243`.
- Colonnes « Chantiers » / « Devis en cours » seulement avec `avecChiffres`
  (`tableau-clients.tsx:67`, `:169`) ; la page clients les éteint aujourd'hui (s02).
- E2E `e2e/clients.spec.ts` (projet « Desktop Chrome », `playwright.config.ts:17`) lit
  `ligne-client`, `client-nom`, `client-email`, `client-telephone`, `client-ville`,
  `lien-modifier` et compte **une** `ligne-client` (`:38-48`) : ces identifiants restent, et
  aucun second exemplaire de la liste ne doit exister dans le DOM.
- Coque : menu en tiroir sous 1024 px ; contenu en marge 16 px sur téléphone
  (`docs/design-system.md:112-116`).

## Open questions
- Aucune bloquante. Seuil retenu : `md` (768 px) — sous la largeur tablette, comme l'issue le
  demande ; entre 768 et 1023 px le tableau tient dans la carte (576 px au plus).

## Escalation check
Migration : non. Nouvel écran : non (écran existant, bloc existant). Autorisation ou
cloisonnement : non. Contrat d'API : non. Dépendance ajoutée : non.

## Tasks (ordered)
1. [x] `src/components/ui/table.tsx` : variante optionnelle (prop, p. ex. `enFichesSurTelephone`)
   qui, sous `md`, empile le tableau : en-têtes masqués visuellement (gardés pour les lecteurs
   d'écran), chaque ligne en bloc séparé par un trait, cellules l'une sous l'autre, plus de
   `min-w-xl` ni de défilement ; rôles ARIA de tableau posés explicitement pour que l'empilement
   ne les efface pas. Au-dessus de `md`, rendu identique à aujourd'hui. Sans la prop, rien ne
   change (devis).
2. [x] `src/components/blocs/tableau-clients.tsx` : `TableauClients` et son esquisse passent la
   variante ; la cellule nom (avatar + nom) en tête de fiche, e-mail / téléphone / ville en
   dessous en texte secondaire ; `min-w-60` seulement à partir de `md` ; un nom ou un e-mail très
   long passe à la ligne sans déborder ; compteurs (quand `avecChiffres`) sur une ligne avec leur
   intitulé. Commentaires mis à jour.
3. [x] `docs/design-system.md` : règle téléphone remplacée (« les listes passent en fiches
   empilées sous 768 px, sans défilement de côté ») ; inventaire du `Table` et de `ListeClients`
   mis à jour.
4. [x] Contrôle visuel (UI check) à 1440, 390 et 360 px, clair et sombre, sur la base de démo
   (125 clients) : liste remplie, page 2, recherche sans résultat, chargement et erreur ;
   captures dans `.ztp/evidence/s23-fix-liste-telephone/`. Puis `pnpm verifier`,
   `pnpm typecheck`, commandes « Comment vérifier » des 3 rules d'interface.

## Run interdicts
- `tableau-lignes-devis.tsx` et tout autre appelant de `Table` : rendu inchangé (pas de prop).
- Aucun `data-testid` renommé ni supprimé ; aucun double rendu de la liste dans le DOM.
- Aucune couleur ni taille en dur ; seulement les jetons et utilitaires du design system.
- Rien sous `src/modules`, `src/app`, `e2e`, `drizzle` ne change.
- Ne jamais arrêter le serveur du PO sur le port 3000 ni toucher `erp` et `erp_demo` en
  écriture ; contrôle visuel sur un autre port (p. ex. 3023) en lecture sur `erp_demo`.

## The point everything turns on
Un seul DOM, transformé par CSS sous `md` (variante de `Table`), plutôt que deux rendus (tableau
caché + fiches) : les identifiants de l'E2E restent uniques et les futures listes héritent du
motif par une prop. Risques : (1) `display: block` sur `table/tr/td` fait perdre la sémantique
de tableau à certains navigateurs → rôles ARIA explicites, à comparer dans l'arbre
d'accessibilité ; (2) le lien étiré `after:inset-0` doit couvrir toute la fiche → la ligne reste
`relative` ; (3) le tableau des devis ne doit pas bouger → aucune prop, rendu à comparer.

## Files touched
`src/components/ui/table.tsx`, `src/components/blocs/tableau-clients.tsx`,
`docs/design-system.md`, `docs/tickets/s23-fix-liste-telephone.md`,
`docs/plans/s23-fix-liste-telephone.md`.

## Acceptance tests
Critères purement visuels : aucun test automatique ne peut échouer sur eux sans mesurer une
largeur (interdit hors `/ztp-design-system`). Un test qui compterait les fiches resterait vert
avec l'ancien tableau : pire que pas de test.

| Criterion | Test (file › name) | Layer |
|---|---|---|
| AC1 | UI check — liste des clients à 390 px : fiches empilées, toucher une fiche ouvre le client | UI check |
| AC2 | UI check — 390 et 360 px, clair et sombre : aucun défilement de côté | UI check |
| AC3 | UI check — 1440 px : tableau inchangé ; `e2e/clients.spec.ts` vert au ship | UI check |
| AC4 | UI check — 390 px : chargement, vide, sans résultat, erreur, pagination | UI check |

## Test strategy
0 test ajouté (budget 25). Non-régression : `e2e/clients.spec.ts` (Desktop Chrome) au ship,
`pnpm test` complet en fin d'exécution (`Full suite: execute-end`). Le reste est le contrôle
visuel ci-dessus, avec captures.

## Definition of Done
Les 4 UI checks faits avec captures ; `pnpm verifier`, `pnpm typecheck`, `pnpm test` en 0 ;
revue `Ship allowed: yes` ; E2E clients vert au ship ; `docs/design-system.md` à jour dans le
même commit ; fusion squash sur `dev`.
