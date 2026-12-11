---
validated: yes
---
# Plan — Story s02-gerer-clients

Branch: `feature/s02-gerer-clients`
Research: `docs/research/s02-gerer-clients.md` — read it first; this plan does not repeat it.

## Target story
s02 — Tenir la liste des clients (complexité 2 au découpage, 3 après recherche ; piste
`full` : migration + nouvel écran). Pas de phase design (ADR 017).
- AC1 — Créer un client (nom, adresse, e-mail, téléphone) le persiste et l'affiche dans la liste.
- AC2 — Sans nom ou sans e-mail : refus avec une erreur sur le champ fautif, rien n'est enregistré.
- AC3 — Modifier une fiche met à jour la liste sans créer de doublon.
- AC4 — Rechercher par nom retourne les clients correspondants de mon entreprise uniquement.

**Décisions du PO (2026-12-11)** — elles s'imposent à l'implémenteur :

| Sujet | Décision |
|---|---|
| Table `entreprises` | déplacée, inchangée, dans `src/core/db/entreprises.schema.ts` (ADR 019) |
| Résultat typé | `Resultat`, `ErreurMetier`, `erreurDeSaisie`, `SAISIE_INVALIDE` dans `src/core/resultat.ts` (ADR 019) |
| Adresse | trois champs facultatifs : `rue`, `code_postal`, `ville` |
| Obligatoires | `nom` et `email` seulement ; `telephone` facultatif |
| E-mail | normalisé en minuscules (comme `equipe`), **unique par entreprise** : un doublon est refusé sur le champ `email` (« Un client utilise déjà cet e-mail. ») |
| Recherche | sans casse ni accents, par la colonne `nom_recherche` (ADR 020) ; `%` et `_` échappés |
| Liste | triée par nom, **50 par page**, paramètre `?page=` ; recherche par `?q=` |
| Rôles | aucune restriction : les trois rôles de bureau ont accès (`docs/stories.md`) |
| Routes | `/clients` (liste + recherche), `/clients/nouveau` (création), `/clients/[id]` (modification) |

## Tasks (ordered)
1. [x] **Tests d'acceptation** (tableau ci-dessous) écrits d'abord, prouvés rouges sur leur
   assertion, commit `test(s02-gerer-clients): acceptance tests`, puis figés. Fabriques
   `src/modules/clients-chantiers/test/fabriques.ts` (`unClient()`, `uneSaisieClient()`),
   faux repository `test/faux-repository.ts` (même contrat que le vrai, sans règle métier).
2. [x] **Couche commune** (ADR 019, 020) : `src/core/resultat.ts` (types et
   `erreurDeSaisie` déplacés tels quels depuis `equipe`) ; `src/core/recherche.ts`
   (`normaliserPourRecherche` : minuscules, décomposition Unicode NFD, accents retirés ;
   `motifLike` : échappe `\`, `%`, `_` puis entoure de `%`). Test : tableau de cas sur
   `normaliserPourRecherche` (`src/core/recherche.test.ts`).
3. [x] **Déplacement de `entreprises`** : `src/core/db/entreprises.schema.ts` (définition
   copiée à l'identique), `equipe.schema.ts` l'importe pour ses clés étrangères et ne la
   définit plus, `equipe.repository.ts` l'importe de `core`, `src/assemblage/schema.ts` la
   réexporte. `equipe.validation.ts`, `.types.ts`, `.connexion.ts`, `.service.ts` importent
   le résultat de `core` ; `equipe/index.ts` réexporte `Resultat` et `ErreurMetier` depuis
   `core`. **Aucun test de s01 modifié.** Preuve : suite de s01 verte, et
   `pnpm db:generate` lancé **avant** la tâche 4 ne produit aucune migration
   (« No schema changes »).
4. [x] **Schéma et migration** : `src/modules/clients-chantiers/clients-chantiers.schema.ts`
   — table `clients` : `id` uuid, `entreprise_id` (clé étrangère → `entreprises`, cascade),
   `nom`, `nom_recherche`, `email`, `telephone`, `rue`, `code_postal`, `ville` (texte,
   facultatifs nullables), `cree_le` ; index sur `entreprise_id`, index unique
   `(entreprise_id, email)`, index `(entreprise_id, nom_recherche)`. Réexport dans
   `src/assemblage/schema.ts`. `pnpm db:generate` ; SQL relu : **seulement**
   `CREATE TABLE clients`, sa clé étrangère et ses index — rien sur `entreprises`. Pas de
   commit séparé (même contrainte que s01 : le pre-commit refuse les modifications non
   indexées). `pnpm db:migrate` sur la base de dev **et** sur `erp_test`.
5. [x] **Module `clients-chantiers`** : `.types.ts` (`Client`, `SaisieClient`,
   `RepositoryClients`, `PageDeClients`), `.validation.ts` (Zod : nom et e-mail obligatoires,
   e-mail en minuscules, texte facultatif vide → `null`, messages en français),
   `.repository.ts` (`creer`, `modifier`, `lire`, `lister` ; **chaque requête filtrée par
   `entrepriseId`**, `modifier` sur `id` **et** `entreprise_id` ; le doublon d'e-mail
   (code PostgreSQL `23505`) renvoyé comme résultat, jamais comme exception ;
   `nom_recherche` calculé ici à partir du nom), `.service.ts` (`creerClient`,
   `modifierClient`, `lireClient`, `listerClients(contexte, { q, page })` ; reçoit le
   `ContexteSession`, jamais d'`entrepriseId` dans la saisie), `index.ts`.
6. [x] **Assemblage** : `src/assemblage/clients-chantiers.ts` (repository sur `base` →
   service), sur le modèle de `assemblage/equipe.ts`.
7. [x] **Écrans** sans style (ADR 017), chacun commence par `exigerSession()` :
   `src/app/clients/page.tsx` (formulaire GET `next/form` `q`, tableau nom / e-mail /
   téléphone / ville, liens « Modifier », pages précédente/suivante, `searchParams` attendu
   avec `await`), `src/app/clients/nouveau/page.tsx` et `src/app/clients/[id]/page.tsx`
   (formulaire commun `formulaire-client.tsx` `"use client"` + `useActionState`), actions
   `"use server"` dans `src/app/clients/actions.ts` (succès → `redirect("/clients")`) ;
   client introuvable ou d'une autre entreprise → `notFound()`. Lien « Clients » sur
   `src/app/page.tsx`. Labels reliés, erreurs reliées et annoncées, `required` sur nom et
   e-mail, `data-testid` stables.
8. [x] **Ancres des règles** : remplacer « ancre de code posée par s02 » par le vrai fichier
   dans `flux-et-formulaires`, `validation-et-erreurs`, `base-et-performance`,
   `tests-par-couche`, `donnees-de-test`, `formulaires-accessibles` (`.claude/rules/`,
   modifiable) et mettre à jour `RULES-INDEX.md`.
9. [x] **Docs** : `docs/architecture.md` (table `clients`, `entreprises` dans `core`),
   relevé `docs/verif/s02-gerer-clients.md`.
10. [x] **Vérifications de fin** : `pnpm test` (suite complète, une fois), `pnpm typecheck`
    (une fois, après la dernière modification), `pnpm verifier` ; contrôle visuel des trois
    écrans dans Chromium (port 3002), captures dans `.ztp/evidence/s02-gerer-clients/`.

## Run interdicts
- Aucun fichier de test de s01 modifié : `git diff dev -- 'src/**/*.test.ts' ':!src/modules/clients-chantiers' ':!src/core/recherche.test.ts'` vide.
- `drizzle/` : seuls les fichiers créés par `pnpm db:generate` ; aucune édition à la main ; jamais `drizzle-kit push`.
- Aucune dépendance ajoutée : `package.json` et `pnpm-lock.yaml` inchangés.
- Aucun fichier protégé modifié (`.dependency-cruiser.cjs`, `biome.json`, `*.config.*`, `.husky/`…).
- Aucun `entrepriseId` lu dans un `FormData`, un paramètre d'URL ou une saisie.
- Aucun style, aucune bibliothèque d'interface (ADR 017).
- Pas de suppression de client, pas de chantier (s03) : hors périmètre.

## The point everything turns on
**Le cloisonnement de chaque requête du repository par l'entreprise de la session** — en
particulier `modifier` et `lire`, qui reçoivent un `id` venu de l'URL. Les trois endroits où
il peut lâcher : (1) un `where(eq(clients.id, id))` sans la clause entreprise — à comparer
avec `equipe.repository.ts` (`lireEntreprise`) ; (2) l'action de modification qui
recopierait un `entrepriseId` du formulaire — à comparer avec
`src/app/connexion/actions.ts`, qui ne transmet que la saisie ; (3) le déplacement de
`entreprises` qui changerait la table — à comparer avec la sortie de `pnpm db:generate`
de la tâche 3, qui doit être vide.

## Files touched
- Nouveaux : `src/core/resultat.ts`, `src/core/recherche.ts`, `src/core/recherche.test.ts`,
  `src/core/db/entreprises.schema.ts`, `src/modules/clients-chantiers/` (index, types,
  validation, schema, repository, service, tests, `test/`), `src/assemblage/clients-chantiers.ts`,
  `src/app/clients/` (page, `nouveau/page.tsx`, `[id]/page.tsx`, `formulaire-client.tsx`,
  `actions.ts`), `e2e/clients.spec.ts`, `drizzle/0001_*.sql` + `drizzle/meta/*` (générés),
  `docs/tests/s02-gerer-clients.md`.
- Modifiés : `src/modules/equipe/{equipe.schema,equipe.repository,equipe.types,equipe.validation,equipe.connexion,equipe.service,index}.ts`,
  `src/assemblage/schema.ts`, `src/app/page.tsx`, `.claude/rules/*` (ancres),
  `.claude/rules/RULES-INDEX.md`, `docs/architecture.md`.

## Acceptance tests

| Criterion | Test (file › name) | Layer |
|---|---|---|
| AC1 | `e2e/clients.spec.ts › AC1 — créer un client l'affiche dans la liste` | end-to-end — the story's only one |
| AC2 | `src/modules/clients-chantiers/clients-chantiers.service.test.ts › AC2 — sans nom ou sans e-mail, refus sur le champ fautif et rien n'est enregistré` | service, faux repository |
| AC3 | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts › AC3 — modifier met à jour la fiche sans doublon, jamais celle d'une autre entreprise` | repository, vraie base |
| AC4 | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts › AC4 — la recherche par nom ignore casse et accents et ne voit que mon entreprise` | repository, vraie base |

Tests de couche, hors critères, pour les règles décidées par le PO (3) :
- `clients-chantiers.repository.int.test.ts › e-mail en double refusé dans la même entreprise, permis dans une autre` — par le service sur le vrai repository : la contrainte de base **et** le message sur le champ `email`.
- `clients-chantiers.repository.int.test.ts › la liste est paginée par 50, triée par nom`.
- `src/core/recherche.test.ts › normaliserPourRecherche` — tableau de cas (`it.each`).

Total : 7 tests sur un budget de 25.

## Test strategy
- Ordre : les 4 tests d'acceptation d'abord, rouges sur leur assertion, revus par le
  relecteur (`Test validation: agent`), figés. AC1 (e2e) n'est pas lancé avant le ship
  (`E2E stage: ship`) : son rouge est « non lancé », comme s01.
- **e2e** : `e2e/clients.spec.ts` installe l'entreprise dans son `beforeAll` (même garde
  `erp_e2e` que `connexion.spec.ts`), se connecte, crée un client, le retrouve dans la liste.
  Lancé seul au ship (`E2E scope: story`) après `Sandbox reset` : lancé avec
  `connexion.spec.ts` sur la même base, la seconde installation serait refusée
  (recherche, « Traps »). Ce conflit n'est pas réglé ici.
- Chaque test d'intégration dans `dansUneTransactionAnnulee`, deux entreprises installées
  par le repository `equipe` (comme `equipe.repository.int.test.ts`).
- Non-régression : les 11 tests de s01 restent verts **sans modification** (tâche 3).
- Contrôle visuel : liste vide, liste avec recherche, formulaire avec erreurs sur nom et
  e-mail, au clavier. On cherche ce qui est cassé, on ne mesure rien.

## Definition of Done
- 4 critères couverts, 7 tests au total, tous verts ; tests figés inchangés depuis leur commit.
- `pnpm test`, `pnpm typecheck`, `pnpm verifier` en code 0, consignés dans `docs/verif/s02-gerer-clients.md`.
- Migration générée relue : création de `clients` seulement.
- Revue passée (`Ship allowed: yes`), puis e2e AC1 et build au ship.
