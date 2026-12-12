---
validated: yes
validated by: reviewer
---
# Acceptance tests — s22-fix-total-clients

> Written by the implementer in tests mode and committed with the tests, alone:
> `test(s22-fix-total-clients): acceptance tests`. `ztp-gate tests-frozen s22-fix-total-clients`
> finds that commit in the history and checks the files below have not changed since. The
> verdict is written by the reviewer in tests mode (`Test validation: agent`).

Work source : `docs/tickets/s22-fix-total-clients.md` (issue #13), quatre critères, AC1 à AC4.
`ztp-gate` n'est pas installé sur ce poste : le tableau a été vérifié à la main — 4 critères,
4 lignes, un test par critère, chaque nom porte son identifiant. Aucune spec E2E dans ce plan
(aucune spec ajoutée ni modifiée) : la règle « le spec E2E passe au rouge une fois »
(`tests.md`) ne s'applique pas. Budget : 4/25.

| Criterion | Test (file › name) | Red run (failing assertion) |
|---|---|---|
| AC1 | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts › AC1 — le total compte les clients de mon entreprise qui correspondent à la recherche, jamais ceux d'une autre` | `:240` `toBe(3)` — reçu `0` : le squelette de `lister` renvoie `total: 0` |
| AC2 | `src/app/(app)/clients/(liste)/liste.test.ts › AC2 — page 2 sur 125 : compteur, « Clients 51 à 100 sur 125 », pages 1 2 3` | `:52` `toBe("125 clients")` — reçu `undefined` : `proprietesDeLaListe` ne remplit pas `compte` |
| AC3 | `src/app/(app)/clients/(liste)/liste.test.ts › AC3 — un seul résultat : « 1 client », « Clients 1 à 1 sur 1 »` | `:64` `toBe("1 client")` — reçu `undefined` |
| AC4 | `src/app/(app)/clients/(liste)/liste.test.ts › AC4 — au-delà de 7 pages : première, dernière, courante et voisines, ellipses` | `:84` `toEqual` — cas « 7 pages, page 4 » : reçu `["4"]` au lieu de `1` à `7` (seule la page courante est produite) |

Commande (`Test focused`) : `pnpm vitest run "src/app/(app)/clients/(liste)/liste.test.ts" src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts src/modules/clients-chantiers/clients-chantiers.service.test.ts`
→ exit 1 ; 10 tests, 4 rouges sur leur assertion (ceux ci-dessus), aucun sur un import, une
syntaxe ou une mise en place ; 6 verts (s02 : AC3, AC4, e-mail unique, pagination par 50, S2 du
repository ; AC2 du service, avec le faux repository repris). Base : `erp_test` locale (docker
compose, 5432), non modifiée (chaque test dans une transaction annulée).

Ce que chaque test fixe :
- **AC1** — vraie base, repository appelé directement. A : 4 clients dont 3 répondent à
  « dupon » (Dupont, Dupond, Agence Dupontel) ; B : 5 clients dont 1 répond à « dupon ».
  E-mails tous distincts (aucun refus pour doublon ne fausse un compte).
  - Recherche « DUPON », **page 2** : aucune ligne, `total` 3. Un total déduit des lignes lues
    (`clients.length`, ou `(page − 1) × 50 + lignes`) donne 0 ou 50 → rouge.
  - Sans recherche : `total` 4. Un comptage sans le filtre de recherche donne 4 pour la
    recherche au lieu de 3 → rouge ; sans le filtre entreprise, 4 + 1 = 5 pour la recherche et
    9 sans recherche → rouge.
  - Témoin : B compte 1 pour « dupon » et 5 en tout, par la même requête.
- **AC2** — fonction pure `proprietesDeLaListe`, page 2 d'une liste de 125 (50 lignes) :
  `compte` « 125 clients », `resume` « Clients 51 à 100 sur 125 », pages exactement
  `1`, `2` (courante), `3`, avec leurs adresses `/clients?page=N`.
- **AC3** — une seule ligne, recherche « dupon », `total` 1 : « 1 client » (singulier) et
  « Clients 1 à 1 sur 1 ». Une fin de plage calculée `A + 49` donne « 1 à 50 » → rouge.
- **AC4** — tableau de cas, dans un seul test (une ligne par cas, message du cas sur chaque
  assertion) : 7 pages, page 4 → `1…7` sans ellipse (limite : « au-delà de 7 ») ; 8 pages,
  page 1 → `1 2 … 8` ; 20 pages, page 3 → `1 2 3 4 … 20` ; page 10 → `1 … 9 10 11 … 20` ;
  page 20 → `1 … 19 20`. Une seule page courante, la bonne, à chaque cas. Aucun cas à écart
  d'une seule page (ex. page 4 sur 20 : `2` ou `…` entre 1 et 3), que le critère ne tranche pas.

## Contrat posé par les squelettes

- `PageDeClients` (`clients-chantiers.types.ts`) gagne `total: number` et `taillePage: number`.
- `clients-chantiers.repository.ts` : `lister` renvoie `total: 0` (squelette neutre, le
  comptage arrive à la tâche 2) et `taillePage: TAILLE_PAGE_CLIENTS` (la constante existante,
  aucune logique).
- `PageDeListe` (`src/components/blocs/pagination-liste.tsx`) devient
  `{ numero; href; courante } | { ellipse: true }` ; `PaginationListe` rend `null` pour une
  ellipse (squelette, la tâche 4 la rend par `PaginationEllipsis`).
- `proprietesDeLaListe` (`liste.ts`) n'est pas touchée : son comportement actuel (« Page N »,
  une seule page, pas de `compte`) est l'état neutre.

## Fichiers figés repris (décision du plan, « Files touched »)

Deux fichiers figés par s02 sont touchés, comme le plan le prévoit ; aucune assertion ni
résultat attendu de s02 n'est changé.

- `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` : un test **ajouté**
  en fin de fichier (AC1) ; les lignes 1 à 208 sont inchangées (`git diff` : 39 lignes
  ajoutées, aucune retirée).
- `src/modules/clients-chantiers/test/faux-repository.ts` : `lister` renvoie aussi
  `total: trouves.length` et `taillePage: TAILLE_PAGE`. Pourquoi : le faux implémente le
  contrat élargi (sinon il ne type plus) ; il compte ce qu'il filtre déjà (entreprise, puis
  recherche). Aucun test de service ne lit ces champs : ce n'est pas un filet, seulement le
  contrat.
- Inchangés : `clients-chantiers.service.test.ts`, `test/fabriques.ts`, `e2e/clients.spec.ts`.

## Écarts déclarés

1. **`pagination-liste.tsx` touché dans le commit des tests** (tâche 4 du plan). Le test d'AC4
   doit typer une entrée « ellipse » ; le type est posé maintenant, avec un rendu neutre
   (`null`) pour que le bloc compile. La forme `{ ellipse: true }` n'est pas fixée par le
   plan : choisie ici, et lue par le test (`"ellipse" in p`).

## Frozen files
- src/app/(app)/clients/(liste)/liste.test.ts
- src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts
- src/modules/clients-chantiers/test/faux-repository.ts
- src/modules/clients-chantiers/clients-chantiers.service.test.ts
- src/modules/clients-chantiers/test/fabriques.ts
- e2e/clients.spec.ts

## Findings

Revue en mode tests (reviewer, contexte neuf, 2026-12-12), sur `b99a0f9` :

- `bash ztp-gate.sh acceptance-tests s22-fix-total-clients` → exit 0 (4 critères, 4 lignes, 4/25).
- `pnpm vitest run "src/app/(app)/clients/(liste)/liste.test.ts" src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts`
  → exit 1 ; 9 tests, 4 rouges sur leur assertion (AC1 `:240` reçu 0 ; AC2 `:52`, AC3 `:64`
  reçu `undefined` ; AC4 `:84` reçu `["4"]`), 5 verts (s02). Aucun rouge sur un import ou une mise en place.
- `pnpm typecheck` → exit 0 (le type `PageDeListe` élargi a un seul consommateur, `liste-clients.tsx`).

Aucun constat. Un test par critère, à la couche de sa règle (AC1 : clause entreprise et
recherche du nouveau comptage, repository sur vraie base ; AC2–AC4 : fonction pure de
l'écran). Aucune des six formes creuses : repository appelé directement, entreprises et
e-mails distincts, B portant un « dupon » qui fait rougir un comptage sans filtre entreprise,
page 2 vide qui fait rougir un total déduit des lignes, aucun `catch`. Squelettes neutres
(`total: 0`, ellipse rendue `null`). Note sans gravité : `liste.test.ts` fabrique ses `Client`
localement (`unClientListe`) au lieu d'une fabrique de domaine ; la fabrique `unClient` renvoie
une saisie sans `id` et `src/app/` n'importe un module que par son `index.ts`, l'écart est donc fondé.
