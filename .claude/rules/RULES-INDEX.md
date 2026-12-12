# Index des règles — quelle règle lire, et quand

Les règles sont rangées par couche de `src/` (ADR 008). Claude Code charge chacune quand un
fichier de ses chemins est lu ; **avant d'écrire dans une couche, lire ses règles**. Le
tableau « Zone rules » d'`AGENTS.local.md` (mêmes chemins) reste l'index de la méthode,
celui que lit Codex. Pas de dossier `04-adapters/` : aucun code ni aucune règle propre aux
adaptateurs pour l'instant (`src/adapters/` est vide). CRUD de référence : **s02
(clients)** — `src/modules/clients-chantiers/` et `src/app/(app)/clients/` — ancre des règles
ADR 015 et 016 (flux, formulaires, validation, base, tests, données de test).

| Règle | Couvre | Chemins | Quand la lire |
|---|---|---|---|
| `00-general/principes.md` | SOLID, limites chiffrées, anti-patterns, sobriété, nommage, commentaires | `**/src/**`, `**/e2e/**`, `**/scripts/**` | avant toute tâche de code |
| `01-ecrans/ecrans.md` | pages et actions minces, pas d'accès direct à la base | `**/src/app/**` | avant d'écrire une page ou une action serveur |
| `01-ecrans/flux-et-formulaires.md` | lecture, écriture par formulaire, routes HTTP, cache, noms de routes | `**/src/app/**` | avant d'ajouter une page, un formulaire ou une route |
| `01-ecrans/formulaires-accessibles.md` | label, erreur reliée et annoncée, clavier, champs obligatoires | `**/src/app/**` | avant d'écrire un formulaire |
| `01-ecrans/design-system.md` | jetons, composants, blocs, conduite face à un écart | `**/src/app/**`, `**/src/components/**` | avant de créer ou de modifier un écran ou un composant |
| `01-ecrans/layout-gabarits.md` | coque, gabarit de chaque type de page, emplacements fixes | `**/src/app/**`, `**/src/components/coque/**`, `**/src/components/gabarits/**` | avant d'ajouter une page ou de toucher la coque ou un gabarit |
| `01-ecrans/implementation-ui.md` | composants réutilisés, icônes, états, bureau / téléphone, clair / sombre | `**/src/app/**`, `**/src/components/**` | avant de coder un écran |
| `02-modules/validation-et-erreurs.md` | schéma Zod du module, résultat typé `ok` / `erreur` | `**/src/modules/**` | avant d'écrire un service ou sa validation |
| `02-modules/montants-et-dates.md` | centimes entiers, arrondi unique, unités, UTC / Europe/Paris, horloge injectée | `**/src/modules/**`, `**/src/core/**` | avant tout calcul de montant, de TVA, de quantité ou de date |
| `02-modules/base-et-performance.md` | pas de N+1, pagination, index, transaction, migration en deux temps | `**/src/modules/**`, `**/src/core/db/**` | avant d'écrire un repository, une table ou une migration |
| `03-core/core.md` | couche commune, environnement, connexion sans instance | `**/src/core/**` | avant de toucher `src/core/` |
| `03-core/journal.md` | journal maison en JSON, rien de sensible | `**/src/core/**` | avant d'écrire ou d'appeler le journal |
| `tests/strategie.md` | définition de fini (commandes), règles à protéger et leur niveau de test, ce qu'on ne teste pas | toujours chargée | avant de planifier ou d'écrire un test |
| `tests/tests.md` | où vit chaque test, comment le lancer | `**/src/**/*.test.ts`, `**/e2e/**` | avant d'écrire ou de lancer un test |
| `tests/autorisation.md` | la session et la matrice des rôles | `**/src/assemblage/session*.test.ts`, `**/src/modules/**/politique*.test.ts` | avant d'écrire un test de cette couche |
| `tests/services.md` | faux repository, tableau de cas | `**/src/modules/**/*.test.ts`, `**/src/core/**/*.test.ts` | avant d'écrire un test de cette couche |
| `tests/donnees.md` | transaction annulée, cas « autre entreprise » | `**/*.int.test.ts`, `**/src/core/db/test/**` | avant d'écrire un test de cette couche |
| `tests/adapters.md` | action, route, composant | `**/src/app/**/*.test.ts`, `**/src/adapters/**/*.test.ts` | avant d'écrire un test de cette couche |
| `tests/e2e.md` | parcours de bout en bout | `**/e2e/**` | avant d'écrire un test de cette couche |
| `tests/donnees-de-test.md` | fabriques par domaine, pas d'aléatoire, horloge injectée, données fictives | `**/src/**/*.test.ts`, `**/e2e/**` | avant de créer des données de test |
| `tests/securite.md` | ce qui est déjà prouvé contre quelle attaque, tests `S<n>`, neutralisation | `**/*.int.test.ts`, `**/src/assemblage/session*.test.ts` | avant d'écrire ou de retirer un test qui prouve une défense |
| `tests/migrations.md` | migrations rejouées depuis zéro, schéma sans migration, piège de `drizzle-kit` | `**/src/**/*.schema.ts`, `**/src/assemblage/schema.ts`, `**/scripts/verifier-migrations.ts` | avant de toucher une table ou une migration |
| `tests/instables.md` | `Test flaky`, quoi faire d'un test instable, faux rouge de données | `**/src/**/*.test.ts`, `**/e2e/**`, `**/scripts/chercher-tests-instables.ts` | quand un test casse sans raison, avant d'ajouter un test lent ou concurrent |
| `securite/cloisonnement-et-roles.md` | entreprise de la session, rôle vérifié côté serveur | `**/src/modules/**`, `**/src/core/**`, `**/src/app/**` | avant toute lecture, écriture, action ou route |
| `securite/entrees-et-sorties.md` | Zod à chaque entrée, pas de SQL concaténé ni de HTML brut, document client sans marge, erreurs muettes | `**/src/**` | avant d'écrire une entrée, une requête ou un document client |
| `securite/secrets-et-donnees-sensibles.md` | `server-only`, pas de secret `NEXT_PUBLIC_*`, rien de sensible vers le client ou le journal | `**/src/**` | avant d'écrire un module serveur, une variable ou une trace |
| `securite/sessions-et-jetons.md` | argon2id, SHA-256, temps constant, cookie, session neuve, essais limités (ADR 001, 006, 018) | `**/src/core/**`, `**/src/modules/equipe/**`, `**/src/assemblage/session.ts` | avant de toucher la connexion, les sessions ou les jetons |
| `securite/points-d-entree-externes.md` | MCP et notification de paiement : authentifier d'abord, idempotence, trace | `**/src/app/**` (limité à `api/`) | avant d'écrire une route sous `src/app/api/` |

## Pistes du cours AG-99

| Groupe | Piste | État |
|---|---|---|
| Structure | helpers | couverte — `principes` (noms fourre-tout interdits) |
| Structure | nommage | couverte — `principes` §4 |
| Structure | routes | couverte — `flux-et-formulaires` |
| Structure | layouts | couverte — `layout-gabarits` ; ancre `src/app/(app)/layout.tsx` (DS-04) |
| Structure | gabarits de page | couverte — `layout-gabarits` ; ancre `src/components/gabarits/` (DS-04) |
| Flux | appels client-serveur | couverte — `flux-et-formulaires` |
| Flux | accès aux données | couverte — `cloisonnement-et-roles`, `base-et-performance` ; ancre `src/modules/equipe/equipe.repository.ts` (s01) |
| Flux | autorisation | couverte — `cloisonnement-et-roles` (ADR 002) ; ancre `src/assemblage/session.ts` (s01) |
| Flux | variables d'environnement | couverte — `core` (`lireEnvironnement()`), `principes` |
| Flux | formulaires | couverte — `flux-et-formulaires` |
| Qualité | validation | couverte — `validation-et-erreurs` |
| Qualité | erreurs | couverte — `validation-et-erreurs`, `flux-et-formulaires` |
| Qualité | logger | couverte — `journal` |
| Qualité | tests par couche | couverte — `tests`, `autorisation`, `services`, `donnees`, `adapters`, `e2e`, `donnees-de-test` |
| Qualité | tests de sécurité (ST-99) | couverte — `securite` |
| Qualité | tests des migrations (ST-99) | couverte — `migrations` |
| Qualité | tests instables (ST-99) | couverte — `instables` |
| Qualité | cache | couverte — `flux-et-formulaires` (aucun cache) |
| Qualité | traductions | non concerné — produit en français seulement |
| Patterns | repository | couverte — ancre `src/modules/equipe/equipe.repository.ts` (s01, ADR 008) |
| Patterns | singleton | couverte — `principes` (interdit, sauf `src/assemblage/`) |
| Patterns | adapter | à poser par s01/s02 (ADR 008, 010) |
| Patterns | injection de dépendances | couverte — `principes` (D), `core`, `ecrans` |

**Hors rules, notés** : les en-têtes HTTP de sécurité (CSP, HSTS, `frame-ancestors`)
relèvent de `next.config.ts` (fichier protégé) et d'un chore de déploiement ; l'audit des
dépendances (`pnpm audit`) relève de la CI (jalon 05). Décisions : ADR 016.
