---
validated: yes
track: flow
---
# Plan — Story s22-fix-total-clients (flow)

Branch: `feature/s22-fix-total-clients`

## Target story
Brief : `docs/tickets/s22-fix-total-clients.md` (GitHub #13). La liste `/clients` affiche le
total de clients et une pagination complète.
- AC1 — La liste renvoie le nombre total de clients de l'entreprise de la session qui
  correspondent à la recherche ; un client d'une autre entreprise n'y est jamais compté.
- AC2 — Avec 125 clients, la page 2 affiche « 125 clients », « Clients 51 à 100 sur 125 » et les
  pages 1, 2, 3, la page 2 courante.
- AC3 — Une recherche qui ne trouve qu'un client affiche « 1 client » et « Clients 1 à 1 sur 1 ».
- AC4 — Au-delà de 7 pages : première page, dernière, courante et ses voisines, « … » entre.

## Verified facts
- **Prémisse vraie** : `lister` ne compte pas — elle lit 51 lignes pour déduire `suivante`
  (`src/modules/clients-chantiers/clients-chantiers.repository.ts:97-121`, commentaire « sans
  compter toute la table »). `PageDeClients` = `{ clients, page, suivante }`
  (`clients-chantiers.types.ts:23-27`), exporté par `index.ts:8`.
- **Prémisse de l'issue à corriger** : la page compte 50 clients, pas 20
  (`TAILLE_PAGE_CLIENTS = 50`, `clients-chantiers.repository.ts:24`, non exporté par
  `index.ts`) ; le brief suit 50.
- Filtres de `lister` : `eq(clients.entrepriseId, entrepriseId)` puis, si recherche,
  `like(clients.nomRecherche, motifLike(recherche))` (`:106-108`) — le comptage doit reprendre ce
  même tableau `filtres`.
- Le service relaie sans transformer : `listerClients` → `repository.lister`
  (`clients-chantiers.service.ts:99-100`).
- Faux repository des tests de service : `lister` (`test/faux-repository.ts:71-86`, sa propre
  `TAILLE_PAGE = 50`, `:16`) — doit renvoyer les nouveaux champs pour typer.
- Écran : `proprietesDeLaListe` (`src/app/(app)/clients/(liste)/liste.ts:59-96`) produit
  `resume: \`Page ${page}\`` (`:83`) et une seule page courante (`:84-90`) ; son commentaire
  dit « ni compteur… » (`:5`). Fonction pure, testable sans rendu (règle `tests/adapters`).
- Bloc : `ListeClients` accepte déjà `compte?: string` (`src/components/blocs/liste-clients.tsx:48`)
  rendu par `CompteurListe` (`:96-97`) et `pagination.resume` en pied (`:105`).
- `PaginationListe` rend `pages: PageDeListe[]` (`src/components/blocs/pagination-liste.tsx:14,
  40-46`) sans ellipse ; `PaginationEllipsis` existe dans `src/components/ui/pagination.tsx:127`.
- Tests existants qui tourneront : `clients-chantiers.repository.int.test.ts` (dont « la liste est
  paginée par 50 », `:147-172`, `toMatchObject` : reste vert avec un champ en plus),
  `clients-chantiers.service.test.ts`, `e2e/clients.spec.ts` (aucun texte de pied ni compteur
  vérifié ; testids `page-precedente` / `page-suivante` gardés).

## Open questions
- Aucune bloquante. Le libellé exact du pied au singulier (« Clients 1 à 1 sur 1 ») suit le
  brief tel qu'écrit ; à corriger au plan si le PO préfère une autre tournure.

## Escalation check
- Migration : non (un `count`, aucune colonne ; index `entreprise_id` existant).
- Nouvel écran : non (même liste). Autorisation / cloisonnement : non changé — le comptage
  reprend le filtre entreprise existant. Contrat d'API externe : non (type interne du module).
  Dépendance : non.

## Tasks (ordered)
1. [x] Tests d'acceptation (tableau ci-dessous), prouvés rouges sur leur assertion, puis figés.
2. [x] Module : `PageDeClients` gagne `total` et `taillePage` ; `lister` compte avec les mêmes
   `filtres` (une requête de comptage, pas de boucle) ; faux repository aligné.
3. [x] Écran : `proprietesDeLaListe` remplit `compte` (« N client(s) »), `resume` (« Clients A à
   B sur N ») et la liste des pages (toutes jusqu'à 7, sinon fenêtre avec ellipses).
4. [x] Bloc : `PageDeListe` accepte une entrée « ellipse », rendue par `PaginationEllipsis`.
5. [x] Doc (`docs/design-system.md`, pagination) ; suite complète, typecheck ; contrôle visuel
   sur `erp_demo` (pages 1, 2, 3 et recherche « dupon »), 1440 / 390 px, clair / sombre.

## Run interdicts
- La taille de page reste 50 ; `e2e/` et les tests figés ne changent pas.
- Le comptage ne lit jamais sans `eq(clients.entrepriseId, …)` ; aucun `entrepriseId` venu de la saisie.
- Aucune requête dans une boucle ; aucune migration ; aucun `data-testid` retiré ou renommé.
- Aucun jeton ni composant inventé (l'ellipse vient de `ui/pagination.tsx`).

## The point everything turns on
Le total doit compter **exactement** ce que la page filtre. Trois endroits où ça peut casser :
le filtre entreprise oublié dans le comptage (fuite — comparer au tableau `filtres` de
`lister`) ; la recherche appliquée à la page mais pas au total (« 125 clients » pendant une
recherche à 4 résultats) ; « Clients A à B » faux sur la dernière page (B = A + nombre de lignes
− 1, pas A + 49).

## Files touched
- `src/modules/clients-chantiers/clients-chantiers.types.ts`, `clients-chantiers.repository.ts`,
  `test/faux-repository.ts`, `clients-chantiers.repository.int.test.ts` (AC1)
- `src/app/(app)/clients/(liste)/liste.ts`, `liste.test.ts` (nouveau, AC2–AC4)
- `src/components/blocs/pagination-liste.tsx`, `src/components/blocs/liste-clients.tsx` (si besoin)
- `docs/design-system.md`, `docs/tickets/s22-fix-total-clients.md`, `docs/plans/s22-fix-total-clients.md`

## Acceptance tests

| Criterion | Test (file › name) | Layer |
|---|---|---|
| AC1 | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts › AC1 — le total compte les clients de mon entreprise qui correspondent à la recherche, jamais ceux d'une autre` | repository, vraie base (transaction annulée) |
| AC2 | `src/app/(app)/clients/(liste)/liste.test.ts › AC2 — page 2 sur 125 : compteur, « Clients 51 à 100 sur 125 », pages 1 2 3` | fonction pure de l'écran |
| AC3 | `src/app/(app)/clients/(liste)/liste.test.ts › AC3 — un seul résultat : « 1 client », « Clients 1 à 1 sur 1 »` | fonction pure de l'écran |
| AC4 | `src/app/(app)/clients/(liste)/liste.test.ts › AC4 — au-delà de 7 pages : première, dernière, courante et voisines, ellipses` | fonction pure de l'écran |

## Test strategy
4 tests (budget 25). AC1 sur vraie base avec deux entreprises (règle `tests/donnees` : cas
« autre entreprise ») et une recherche. AC2–AC4 sur la fonction pure de mise en forme, sans
rendu (règle `tests/adapters`). Le rendu du compteur et de l'ellipse : contrôle visuel sur
`erp_demo`, pas de test de composant. Ship : aucune spec E2E modifiée ; `e2e/clients.spec.ts`,
seule spec qui ouvre `/clients`, est rejouée une fois comme filet. Pas de build (aucune route).

## Definition of Done
Les 4 tests verts ; suite complète et typecheck verts ; `pnpm verifier` vert ; vérifications des
rules d'interface sans ligne nouvelle ; contrôle visuel sur `erp_demo` fait et capturé ; revue
`Ship allowed: yes` ; fusion sur `dev` ; issue #13 fermée avec le lien du commit.
