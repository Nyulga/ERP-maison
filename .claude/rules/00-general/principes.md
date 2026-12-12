---
paths:
  - "**/src/**"
  - "**/e2e/**"
  - "**/scripts/**"
---
# Principes communs — s'appliquent à tout le code, à chaque tâche

Cette règle complète les règles de zone (`core`, `ecrans`, `tests`…, listées dans
`.claude/rules/RULES-INDEX.md`), qui précisent ce
qu'elle impose dans leur couche. Les sources de vérité restent `docs/prd.md`, la story en
cours (`docs/stories.md`), son plan `docs/plans/<id>.md` et les ADR `docs/decisions/`.
Décision : ADR 010.

## 1. Avant de coder

1. Relire la story en cours et son plan, puis les ADR qu'ils citent.
2. Relire cette règle et la règle de **chaque zone** que la tâche va toucher.
3. Vérifier que la branche est celle de la tâche : `feature/<id>` (ou `chore/<id>`) dans
   son worktree `.worktrees/<id>/`, `dev` pour une Quick Fix.
4. Une demande contredit une règle : **s'arrêter et le signaler**. Jamais de
   contournement silencieux.

## 2. SOLID : l'esprit, pas une architecture

L'architecture est fixée par `docs/choix.md` et l'ADR 008 (monolithe modulaire, pas
d'hexagonal partout). SOLID dit **comment** découper à l'intérieur.

| Principe | Ce que ça veut dire ici |
|---|---|
| **S** · Responsabilité unique | Un fichier, une fonction ou un composant fait **une** chose. Un élément qui fait « et aussi… » se découpe. |
| **O** · Ouvert/fermé | On étend en **ajoutant** (un cas dans une table, une implémentation), pas en empilant des `if` dans du code existant. |
| **L** · Substitution | Deux implémentations d'une même interface sont interchangeables : elles passent les mêmes tests. |
| **I** · Ségrégation des interfaces | Des interfaces petites, définies selon le besoin de celui qui les utilise. Pas d'objet fourre-tout. |
| **D** · Inversion des dépendances | Un service reçoit son repository et ses adaptateurs **en paramètre** (un objet de dépendances) ; il n'importe ni Drizzle ni un adaptateur concret. Les instances sont créées et assemblées à **un seul** endroit : `src/assemblage/`, que seules les portes (`src/app/`) et les tests importent. |

## 3. Zéro god file, zéro code spaghetti : limites chiffrées

Des plafonds, pas des objectifs. Contrôlés par `pnpm verifier`, sauf l'imbrication.

| Mesure | Limite | Contrôle |
|---|---|---|
| Lignes par fichier | ≤ 250 | Biome `noExcessiveLinesPerFile` |
| Lignes par fonction (composant compris) | ≤ 60 | Biome `noExcessiveLinesPerFunction` |
| Complexité cognitive par fonction | ≤ 10 | Biome `noExcessiveCognitiveComplexity` |
| Paramètres par fonction | ≤ 3 (un composant reçoit un seul objet de propriétés) | Biome `useMaxParams` |
| Profondeur d'imbrication | ≤ 3 | relecture (la complexité cognitive la pénalise déjà) |
| Code dupliqué | ≤ 2 % | jscpd (`.jscpd.json`) |
| Imports circulaires | interdits | dependency-cruiser, `pas-de-cycle` |

En plus :
- **Pas de valeur magique** : une constante métier a un nom (`DELAI_RELANCE_JOURS = 7`).
- **Retour anticipé** plutôt qu'une pile de `if` imbriqués.
- **Pas de code mort, pas de code commenté**, pas de `TODO` sans issue associée.
- **Pas de fichier ni de dossier `util(s)`, `utility`, `utilities`, `helper(s)`, `common`,
  `misc`, `shared`, ni leurs équivalents français `outil(s)`, `commun(s)`, `divers`,
  `partage`, `aide(s)`**, seul, en préfixe, en suffixe, numéroté ou entre parenthèses
  (`utils-dates/`, `date-helpers.ts`, `outils2.ts`, `(commun)/`) : un code transverse
  porte un nom qui dit ce qu'il fait (`format-montant.ts`, `horloge.ts`). `lib` reste
  admis (ADR 014).
- **Seul `src/core/env.ts` mentionne `process` ou `.env`** dans `src/` (ADR 012, 013).
- **Dans un module, seuls `*.repository.ts`, `*.schema.ts` et les tests du repository
  importent `drizzle-orm`, `pg`, `src/core/db/`, `src/adapters/` ou `src/assemblage/`** ;
  un service, un `index.ts` ou tout autre fichier, quel que soit son nom, n'en importe
  aucun : règle `module-sans-infrastructure` (ADR 013).
- **Pas de `any` explicite** : Biome `noExplicitAny` en erreur (ADR 013).
- **Désactiver une règle est interdit** : `biome-ignore`, `@ts-ignore`,
  `@ts-expect-error`, `@ts-nocheck`, quelle que soit la casse, y compris dans la
  configuration à la racine et les `.mts`/`.cts`, dans tout fichier de code suivi
  (`docker/`, `drizzle/` compris) ; l'exception en ligne de gitleaks (`gitleaks` suivi de
  `:allow`) est interdite dans tout fichier suivi ; un test ne se saute sous aucune forme
  (`.skip`, `ctx.skip()`, `skip()`, `it["skip"]`, `.skipIf`, `.runIf`, `.todo`, `.fails`,
  les options `{ skip: true }`, `{ fails: true }`, `{ todo: true }`). Vraiment
  inévitable : s'arrêter, demander l'accord du PO, et écrire la justification sur la
  même ligne.
- **Une seule configuration par outil** à la racine : pas de `.dependency-cruiser.json`
  à côté du `.cjs`, ni de `next.config.js` à côté du `.ts` (ADR 014).

### Anti-patterns interdits
- Singleton et état global modifiable — seule exception : les instances uniques créées
  dans `src/assemblage/` (la connexion à la base, par exemple) ;
- god object, god service, god file ;
- logique métier dans un écran, une route ou un repository ;
- pattern ajouté « au cas où », sans besoin réel dans la story en cours.

### Sobriété : le code le plus simple qui respecte les règles
- **Chercher avant d'écrire** : réutiliser ce qui existe déjà dans le projet.
- **Pas de dépendance pour quelques lignes** ; **une dépendance ajoutée est justifiée par un
  ADR** (`docs/decisions/`, dans le commit qui l'ajoute) : besoin réel, maintenance active,
  licence, aucune vulnérabilité connue, et les options écartées (l'écrire soi-même, une
  autre librairie). Sans ADR, pas de nouvelle ligne dans `package.json`.
- **Supprimer vaut mieux qu'ajouter** : le code devenu inutile part dans la même
  story, avec ses tests.
- **Corriger la cause, pas le symptôme**, une seule fois, à l'endroit partagé.
- **Rien « pour plus tard »** : une idée hors de la story devient une issue.

## 4. Nommage

- Le vocabulaire métier est celui de `docs/prd.md`, en français, partout dans le code.
- Les identifiants n'ont pas d'accents. Les termes techniques des patterns restent en
  anglais (`Repository`, `Adapter`).
- Un nom dit **ce que fait** la chose, jamais comment elle est faite.

## 5. Commentaires : en français, utiles et bien écrits

- Chaque fichier commence par une courte description de son rôle.
- Chaque composant ou fonction publique, et chaque règle métier, explique sa
  responsabilité et sa **raison d'être**.
- Chaque choix non évident est justifié, avec un renvoi vers l'ADR ou la story concernée.
- Interdit : paraphraser le code, le style télégraphique, le franglais inutile, les
  commentaires périmés.

## 6. Non-régression

La doctrine de test de la méthode prime (`AGENTS.md`, section Testing, et le skill
`testing-doctrine`) : tests d'acceptation d'abord, budget, tests figés, quand lancer quoi.
Cette règle n'y ajoute que deux points :
- un bug corrigé commence par un test qui le **reproduit**, vu rouge avant la correction ;
  ce test reste dans la suite ;
- on ne supprime, ne saute (`skip`, `only`) ni n'affaiblit un test existant sans l'accord
  du PO.

## Comment vérifier

- `pnpm verifier` passe : Biome (tailles, complexité, paramètres), dependency-cruiser
  (cycles, frontières, `src/assemblage/`), jscpd (duplication), puis
  `scripts/verifier-desactivations.mjs` (désactivations de règle, exception de
  gitleaks, tests sautés, mention de `process` ou de `.env`, noms interdits,
  configurations concurrentes).
- Les points de lecture (SOLID, imbrication, commentaires, sobriété) sont relus par le
  `reviewer` de `/ztp-review`.

Anchor: src/assemblage/base.ts, scripts/verifier-desactivations.mjs
