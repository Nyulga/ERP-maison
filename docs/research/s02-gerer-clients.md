# Research — Story s02-gerer-clients

## The five structuring facts
1. **Migration : oui.** Aucune table `clients` n'existe (`src/assemblage/schema.ts:6` ne réexporte que `equipe.schema`). Nouveau module `src/modules/clients-chantiers/` (domaine nommé par ADR 008, `AGENTS.local.md` « Structure »), migration générée par `pnpm db:generate`, **commit séparé**. → parcours `full`.
2. **Piège bloquant — clé étrangère vers `entreprises`.** `module-par-son-index` (`.dependency-cruiser.cjs:38-46`) interdit d'importer `equipe.schema.ts` depuis un autre module ; or `equipe/index.ts:3` réexporte `equipe.repository.ts`, qui commence par `import "server-only"` (`equipe.repository.ts:5`). `drizzle-kit` charge le schéma **sans** la condition `react-server` (`scripts/installer.ts` montre qu'elle est nécessaire pour `server-only`) : importer l'index depuis un schéma fera échouer `pnpm db:generate`. À trancher au plan (questions ouvertes, Q1).
3. **Piège — résultat typé et erreur de saisie vivent dans `equipe`.** `Resultat`, `ErreurMetier` (`equipe.types.ts:9-19`) sont exportés par l'index ; `erreurDeSaisie` et `SAISIE_INVALIDE` (`equipe.validation.ts:37-51`) **ne le sont pas**. Les recopier déclenche `jscpd` (`pnpm verifier`). À trancher (Q2).
4. **s02 est le CRUD de référence** : six règles de zone attendent leur « ancre de code posée par s02 » (`flux-et-formulaires`, `validation-et-erreurs`, `base-et-performance`, `tests-par-couche`, `donnees-de-test`, `formulaires-accessibles`) et `RULES-INDEX.md` le dit. Le code de s02 sera recopié par s03–s16 : sa forme compte autant que ses critères.
5. **Cloisonnement par la session.** L'entreprise vient de `exigerSession()` (`src/assemblage/session.ts:34`) → `ContexteSession.entrepriseId` (`equipe.types.ts:27-32`), jamais de la saisie (`cloisonnement-et-roles`). AC4 se prouve au repository avec le cas « autre entreprise » (`tests-par-couche`). Aucune restriction de rôle sur s02 (`docs/stories.md` « Rôles et acteurs »).

## Target story
`s02-gerer-clients` — complexité 2. *En tant que secrétaire, je veux créer et retrouver une fiche client pour qu'un chantier et un devis soient rattachés au bon client.* Dépend de s01 (livrée sur `dev`, `docs/reviews/s01-connexion-equipe.md` : `Ship allowed: yes`).
- AC1 — Créer un client (nom, adresse, e-mail, téléphone) le persiste et l'affiche dans la liste.
- AC2 — Sans nom ou sans e-mail : refus avec une erreur sur le champ fautif, rien n'est enregistré.
- AC3 — Modifier une fiche met à jour la liste sans créer de doublon.
- AC4 — Rechercher par nom retourne les clients correspondants de **mon** entreprise uniquement.
Notes : e-mail obligatoire (il portera le devis, s07) ; ni segmentation, ni historique, ni particulier/professionnel.

## Current state of the code
- Un seul module, `src/modules/equipe/` (s01) : `index.ts` (18 l.), `.service.ts`, `.repository.ts`, `.schema.ts`, `.types.ts`, `.validation.ts`, `.connexion.ts`, `test/fabriques.ts`, `test/faux-repository.ts`, tests `.test.ts` / `.int.test.ts`. **C'est le gabarit à suivre.**
- Écrans : `src/app/page.tsx` (accueil, `exigerSession()` puis `serviceEquipe.lireAccueil`), `src/app/connexion/` (page + `formulaire-connexion.tsx` `"use client"` avec `useActionState` + `actions.ts` `"use server"`), `src/app/actions-session.ts`, `src/app/affichage.ts`. Sans style (ADR 017). **Aucun lien de navigation** depuis l'accueil.
- Assemblage : `src/assemblage/equipe.ts` (service sur `base` + `creerHorlogeSysteme()`), `base.ts`, `schema.ts`, `session.ts`.
- Migration existante : `drizzle/0000_old_kinsey_walden.sql` (5 tables de s01).
- e2e : `e2e/connexion.spec.ts` (installe l'entreprise dans `beforeAll` via `scripts/installer.ts`), `e2e/accueil.spec.ts`.

## Anchor points
- Schéma : `src/modules/clients-chantiers/clients-chantiers.schema.ts` + ligne `export *` dans `src/assemblage/schema.ts`.
- Assemblage : nouveau `src/assemblage/clients-chantiers.ts` (même forme que `assemblage/equipe.ts:7-11`).
- Écrans (règle `flux-et-formulaires`, routes françaises au pluriel) : `src/app/clients/page.tsx` (liste + recherche), création et modification (`/clients/[id]`, et une route de création à nommer au plan), actions `"use server"` qui appellent le service ; lien depuis `src/app/page.tsx`.
- Fabriques : `src/modules/clients-chantiers/test/fabriques.ts` (`unClient()`), sur le modèle de `equipe/test/fabriques.ts`.
- Test repository : `clients-chantiers.repository.int.test.ts` avec `dansUneTransactionAnnulee` (`src/core/db/test/transaction-annulee.ts:9`).

## Verified APIs / functions
- `exigerSession(): Promise<ContexteSession>` — `src/assemblage/session.ts:34`, redirige vers `/connexion` sans session valide.
- `ContexteSession { membreId, entrepriseId, nom, role }` — `equipe.types.ts:27`.
- `Resultat<T>`, `ErreurMetier { code, message, champs? }` — `equipe.types.ts:9-19`, exportés par `equipe/index.ts:9-18`.
- `erreurDeSaisie(erreur: z.ZodError): ErreurMetier`, `SAISIE_INVALIDE` — `equipe.validation.ts:37-51`, **non exportés** par l'index.
- `creerBase(url) → { db, fermer }`, types `Base`, `Transaction` — `src/core/db/client.ts:9-17`.
- `dansUneTransactionAnnulee(db, corps)` — `src/core/db/test/transaction-annulee.ts:9`.
- `Horloge`, `creerHorlogeSysteme()` — `src/core/horloge.ts:3,9`.
- Next.js installé (16) : `searchParams` d'une page est une **Promise** (`node_modules/next/dist/docs/app/api-reference/file-conventions/page.md:67-84`) ; `next/form` pour un formulaire GET de recherche (`.../components/form.md:14-27`).
- Drizzle : `pgTable`, `uuid().defaultRandom()`, `index()`, `references()` déjà utilisés dans `equipe.schema.ts`.

## Traps & constraints
- **`server-only` dans un test** : `vi.mock("server-only", () => ({}))` en tête (`AGENTS.local.md`, « Session »).
- **`module-sans-infrastructure`** (`.dependency-cruiser.cjs:67-82`) : seuls `*.repository.ts`, `*.schema.ts` et `*.repository(.int)?.test.ts` touchent `core/db`, `pg`, `drizzle-orm`. Un test d'intégration qui n'est pas nommé `.repository.int.test.ts` sera refusé (déjà rencontré par s01, `docs/tests/s01-connexion-equipe.md`, « Écart au plan »).
- **`ecrans-sans-base` / `ecrans-sans-connexion`** : une page n'importe ni repository, ni `core/db`, ni `assemblage/base.ts`.
- **Liste paginée obligatoire** (`base-et-performance`) même si aucun AC ne la cite ; index sur `entreprise_id`.
- **Recherche par nom** : SQL paramétré uniquement (`entrees-et-sorties`) ; un `%` ou `_` saisi doit être échappé, sinon `ILIKE` le lit comme joker.
- **Cloisonnement de la modification (AC3)** : l'`id` d'un client vient de l'URL ; la mise à jour doit filtrer `id` **et** `entreprise_id` de la session, sinon un client d'une autre entreprise est modifiable par son identifiant (même risque que s01 AC4).
- **e2e** : le spec de s02 doit installer l'entreprise lui-même (`E2E scope: story` ne lance que les specs du diff). Mais `scripts/installer.ts` **refuse une seconde installation** (code de sortie 1 → `execSync` lève) : lancé avec `connexion.spec.ts` sur la même base `erp_e2e`, l'un des deux `beforeAll` échoue. Sans effet au ship de s02 (scope story), mais à dire au plan.
- **Mise en page** : écrans sans style, labels reliés, erreurs annoncées, `data-testid` (ADR 017, `formulaires-accessibles`). Pas de phase design (ADR 017 couvre s01 et s02).
- **Hooks** : `pnpm verifier` (Biome, frontières, jscpd, désactivations, noms interdits) et `pnpm typecheck` avant chaque commit ; `pnpm build` et `pnpm test` avant chaque push.
- **Tickets ouverts de s01** (#5, #6, #7) : aucun ne touche les fichiers de s02. #7 (verrou perpétuel, majeur) devait passer « juste après s01 » selon la décision du PO.

## Open questions
- **Q1 — Clé étrangère `clients.entreprise_id → entreprises.id`.** Options : (a) exporter la table `entreprises` depuis un fichier sans `server-only` de `equipe` et l'autoriser explicitement dans `.dependency-cruiser.cjs` (fichier protégé : modification par le PO) ; (b) importer `equipe.schema` directement, avec une exception à `module-par-son-index` limitée aux `*.schema.ts` (même fichier protégé) ; (c) colonne `entreprise_id uuid not null` + index, **sans** clé étrangère au niveau Drizzle, la contrainte étant ajoutée à la main dans la migration — interdit (« la migration générée ne se modifie pas à la main », plan s01) ; (d) pas de clé étrangère du tout. Décision du PO au plan.
- **Q2 — Où vivent `Resultat`, `ErreurMetier`, `erreurDeSaisie`, `SAISIE_INVALIDE` ?** (a) les déplacer dans `src/core/` (refactor qui touche s01) ; (b) les exporter par `equipe/index.ts` et les importer depuis `clients-chantiers` (dépendance d'un domaine à un autre pour un outil commun) ; (c) les recopier (refusé par jscpd).
- **Q3 — Recherche** : insensible à la casse, oui (`ILIKE`) ; insensible aux accents (« Benoit » trouve « Benoît ») ? Demande l'extension `unaccent` → hors AC, à confirmer.
- **Q4 — Doublons à la création** : AC3 parle de la modification (pas de seconde ligne). Faut-il aussi refuser deux clients au même e-mail ? Aucun AC ne le demande.
- **Q5 — Format du téléphone et de l'adresse** : texte libre (une seule zone d'adresse) ou champs séparés (rue, code postal, ville) ? Le devis (s07) affichera l'adresse.
- **Q6 — Taille de page** de la liste (pagination obligatoire, aucune valeur fixée).

**Décisions du PO (2026-12-11), au plan** : Q1 → la table `entreprises` passe dans `src/core/db/` (ADR 019) ; Q2 → résultat typé dans `src/core/resultat.ts` (ADR 019) ; Q3 → sans accents, par une colonne normalisée (ADR 020) ; Q4 → e-mail unique par entreprise ; Q5 → rue, code postal, ville séparés ; Q6 → fixé au plan.

## Real complexity
**3**, pas 2. Le CRUD lui-même est un 2. Mais s02 crée le premier module après `equipe`, et la première migration après celle de s01. Il fait aussi deux choix structurants qui dépassent la story : la clé étrangère entre modules (Q1) et la place du résultat typé partagé (Q2). Il pose enfin les ancres de six règles. Pas de découpage : la story reste petite en code, le coût est dans les décisions.
