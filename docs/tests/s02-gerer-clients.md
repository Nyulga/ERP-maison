---
validated: yes
validated by: reviewer
---
# Acceptance tests — s02-gerer-clients

> Written by the implementer in tests mode and committed with the tests, alone:
> `test(s02-gerer-clients): acceptance tests`. `ztp-gate tests-frozen s02-gerer-clients`
> finds that commit in the history and checks the files below have not changed since. The
> verdict is written by the reviewer in tests mode (`Test validation: agent`).

`ztp-gate` n'est pas installé sur ce poste : le tableau a été vérifié à la main — 4 critères,
4 lignes, une par critère, chaque nom porte son identifiant.

| Criterion | Test (file › name) | Red run (failing assertion) |
|---|---|---|
| AC1 | `e2e/clients.spec.ts › AC1 — créer un client l'affiche dans la liste` | non lancé : `E2E stage: ship` (ni `/clients`, ni lien « Clients » encore) |
| AC2 | `src/modules/clients-chantiers/clients-chantiers.service.test.ts › AC2 — sans nom ou sans e-mail, refus sur le champ fautif et rien n'est enregistré` | `:35` `toEqual` — champs `{}` au lieu de `{ nom: /\S/ }` |
| AC3 | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts › AC3 — modifier met à jour la fiche sans doublon, jamais celle d'une autre entreprise` | `:60` `toBe(true)` — la modification renvoie `ok: false` |
| AC4 | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts › AC4 — la recherche par nom ignore casse et accents et ne voit que mon entreprise` | `:105` `toEqual` — `[]` au lieu de `["Benoît Martin Démo", "Paul Benoit Démo"]` |

Tests de couche du plan écrits avec eux, dans le fichier figé (hors tableau) :

| Test (file › name) | Red run |
|---|---|
| `clients-chantiers.repository.int.test.ts › e-mail en double refusé dans la même entreprise, permis dans une autre` | `:136` `toBe(true)` — la première création renvoie `ok: false` |
| `clients-chantiers.repository.int.test.ts › la liste est paginée par 50, triée par nom` | `:169` `toEqual` — `[]` au lieu de `Client 01 … 50` |

Commande : `pnpm vitest run src/modules/clients-chantiers/clients-chantiers.service.test.ts src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts`
→ 5 tests, 5 rouges sur leur assertion, aucun sur un import ou une mise en place (les deux
entreprises sont bien installées par le repository `equipe`). Le 7e test du plan,
`src/core/recherche.test.ts › normaliserPourRecherche`, appartient à la tâche 2 (fonction
pure de la couche commune) : il n'est pas figé ici. Budget : 7/25.

## Contrat posé par les squelettes

- `RepositoryClients` (`clients-chantiers.types.ts`) : `creer(entrepriseId, saisie)`,
  `modifier(entrepriseId, id, saisie)` → `EcritureClient` (`{ ok: true, client }` ou
  `{ ok: false, refus: "email-deja-utilise" | "client-introuvable" }`, jamais une
  exception) ; `lire(entrepriseId, id)` → `Client | null` ;
  `lister(entrepriseId, { q, page })` → `PageDeClients { clients, page, suivante }`.
  `q` est **brut** : le repository le normalise (ADR 020) et échappe `%`/`_` ; `page`
  commence à 1. Le message « Un client utilise déjà cet e-mail. » est posé par le service,
  pas par le repository (le faux ne porte aucun texte).
- `ServiceClients` : `creerClient(contexte, saisie)`, `modifierClient(contexte, id, saisie)`
  → `Resultat<Client>` ; `lireClient`, `listerClients(contexte, { q, page })`.
- Squelettes neutres : `clients-chantiers.repository.ts`, `clients-chantiers.service.ts`
  (refus vide, `null`, liste vide). `Resultat` vient encore de `@/modules/equipe` ; il
  passe dans `src/core/resultat.ts` à la tâche 2, et `equipe` continue de le réexporter
  (ADR 019) : le test figé d'AC2 qui l'importe de là reste valide.
- À savoir pour la phase de code : le test « e-mail en double » relit la liste **après** le
  refus, dans la transaction de test. Une violation d'unicité y annule la transaction
  entière : l'insertion doit donc se faire dans un point de sauvegarde
  (`db.transaction(...)`, imbriqué sur une transaction) pour que le refus reste un
  résultat.

## Lancer l'e2e (AC1) — séquence du ship

Même base dédiée `erp_e2e` que s01 (`docs/tests/s01-connexion-equipe.md`). Une seule
séquence pour toute la suite : l'entreprise est installée une fois par
`e2e/installation.setup.ts` (compte de `e2e/compte-e2e.ts`), que le spec soit lancé seul ou
avec les autres. Note (chore e2e-installation-unique) : ce spec figé a été repris après sa
livraison ; ses assertions sont inchangées, le conflit d'installation est réglé.

1. `docker compose up -d`
2. Rien n'écoute sur le port de la story (3002).
3. `DATABASE_URL=postgres://erp:erp@localhost:5432/erp_e2e pnpm exec tsx scripts/reinitialiser-base-e2e.ts`
4. `DATABASE_URL=postgres://erp:erp@localhost:5432/erp_e2e PORT=3002 pnpm test:e2e e2e/clients.spec.ts`

`data-testid` attendus par le spec : `lien-clients` (accueil) ; `lien-nouveau-client`,
`ligne-client`, `client-nom`, `client-email`, `client-telephone`, `client-ville`,
`lien-modifier` (liste) ; `champ-nom`, `champ-email`, `champ-telephone`, `champ-rue`,
`champ-code-postal`, `champ-ville`, `bouton-enregistrer` (formulaire).

## Frozen files
- e2e/clients.spec.ts
- src/modules/clients-chantiers/clients-chantiers.service.test.ts
- src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts
- src/modules/clients-chantiers/test/fabriques.ts
- src/modules/clients-chantiers/test/faux-repository.ts

## Findings

Revue en mode tests, contexte neuf, sur le commit 2f75123. `ztp-gate` absent du poste :
contrôles faits à la main — 4 critères, 4 lignes, noms identiques à ceux du plan et des
fichiers ; fichiers figés inchangés depuis 2f75123 ; budget 6 figés + 1 prévu (tâche 2) =
7/25, aucun budget déclaré par le plan. Passage rouge rejoué :
`pnpm vitest run …service.test.ts …repository.int.test.ts` → 5 échecs, tous sur leur
assertion (`:35`, `:60`, `:105`, `:136`, `:169`). `tsc --noEmit` → code 0 (fichiers figés
et squelettes compilent). Pour chaque test, la suppression de la règle nommée le rend rouge
(clause entreprise de `modifier`/`lire`/`lister`, normalisation, échappement `%`/`_`,
unicité par entreprise, minuscules, tri, taille de page, validation à la création et à la
modification). Aucune des six formes creuses relevée.

- **major — conflit de la suite e2e** (`e2e/clients.spec.ts:27-35` avec
  `e2e/connexion.spec.ts:22-38`). Les deux specs installent chacun leur entreprise dans
  `beforeAll` ; l'installation est refusée dès qu'une entreprise existe. `pnpm test:e2e`
  lancé en entier (`fullyParallel: true`) après une remise à zéro échoue donc à coup sûr,
  alors qu'il passait avant s02. Sans effet sur le ship de s02 (`E2E scope: story`) et
  connu, accepté par le PO dans le plan validé ; impossible à régler dans s02 sans toucher
  le spec d'une autre story ou une config protégée. À ouvrir en issue GitHub (installation
  e2e partagée, une seule fois). Ne bloque pas la validation.
- **minor — import de `Resultat` depuis `@/modules/equipe`**
  (`clients-chantiers.service.test.ts:5`). ADR 019 place le résultat typé dans `core` et
  rejette qu'un futur module dépende d'`equipe` pour cet outil. Le fichier étant figé, ce
  lien devient permanent. Il reste valide tant qu'`equipe/index.ts` réexporte le type
  (ADR 019 le prévoit) ; type seul, aucun effet à l'exécution.

Écarts annoncés par l'implémenteur, jugés : (1) tests de couche écrits et figés maintenant —
prévus par le plan, dans le budget, accepté ; (2) `recherche.test.ts` en tâche 2 — conforme
à la tâche 2 du plan ; (3) `EcritureClient` — traduit la décision « doublon renvoyé comme
résultat, jamais comme exception », accepté ; (4) `q` brut normalisé par le repository —
compatible avec ADR 020, accepté ; (5) `%`/`_` dans AC4, modification dans AC2 — décision
du PO et périmètre d'AC2, accepté ; (6) voir le finding minor ci-dessus ; (7)
`lireUrlBaseE2e` existe (`scripts/e2e/url-base-e2e.ts:29`), garde plus stricte, accepté ;
(8) point de sauvegarde — juste pour `modifier` ; pour `creer`, un
`onConflictDoNothing` sans exception est une autre voie possible : la note du contrat est
un conseil, pas une obligation.
