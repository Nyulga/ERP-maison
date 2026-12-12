---
paths:
  - "**/src/**/*.test.ts"
  - "**/e2e/**"
---
# Données de test — fabriquées, fixes, fictives (ADR 016)

- Une **fabrique par domaine** (`unClient()`, `unDevis()`…) renvoie un objet valide ; le
  test passe explicitement ce qui compte pour lui : `unClient({ email: "…" })`.
- Aucune donnée aléatoire : mêmes entrées, même résultat, à chaque lancement.
- Le temps vient d'une **horloge injectée** (`horloge`) ; jamais `new Date()` ni
  `Date.now()` dans un test.
- Aucune adresse e-mail réelle ni donnée personnelle réelle : domaine `example.com`, noms
  fictifs.
- Chaque test crée les données qu'il lit ; il ne dépend ni de l'ordre des tests ni de
  données laissées par un autre.
- Les fabriques d'un domaine vivent dans `src/modules/<domaine>/test/fabriques.ts`, à côté
  de son faux repository (`test/faux-repository.ts`).

## Comptes du seed de `erp_test`

Écrits par `scripts/seed/seed-base-test.ts` (`Test reset`, ADR 023), fictifs et fixes ; pour
essayer à la main sur `erp_test`, jamais une donnée réelle.

| Entreprise | Chef | E-mail | Mot de passe | Clients |
|---|---|---|---|---|
| Studio A Démo | Alix Démo | `demo-chef-a@example.com` | `mot-de-passe-demo-a` | 3 (`demo-client-a1@` à `a3@example.com`) |
| Studio B Démo | Basile Démo | `demo-chef-b@example.com` | `mot-de-passe-demo-b` | 3 (`demo-client-b1@` à `b3@example.com`) |

- **Aucun test ne lit ni n'écrit ces données**, ni ne réutilise ces e-mails : l'e-mail d'un
  membre est unique sur l'instance, un test qui le reprendrait échouerait après le seed.
  Chaque test crée ses données dans sa transaction annulée, et reste vert avec ou sans seed.

## Base de démonstration `erp_demo`

Remise à zéro et remplie par `pnpm exec tsx scripts/reinitialiser-base-demo.ts` (URL dans
`DATABASE_URL_DEMO`), par la couche données seulement (`scripts/seed/seed-demo.ts`, clients
dans `scripts/seed/donnees-demo-clients.ts`), en une transaction, sans aléatoire : deux
passages affichent le même compte et la même empreinte des noms. Pour regarder les écrans,
jamais pour un test automatique ; fictive, jamais une donnée réelle.

| Entreprise | Chef | E-mail | Mot de passe | Clients |
|---|---|---|---|---|
| Studio Démo Lumière | Camille Démo | `chef-demo@example.com` | `mot-de-passe-demo` | 125 (`client-demo-001@` à `125@example.com`), 3 pages de 50 |

- Contenu : particuliers, entreprises, mairies, collèges ; trois noms très longs ; accents et
  ligatures (« L'Œuvre Lumière », « Hôtel-Dieu Événements », « Ægis Productions ») ; un
  téléphone sur quatre et une adresse sur cinq absents ; cinq noms proches (« Dupont… »,
  « Dupond… », « Du Pont… ») ; une saisie piégée (« Remise 100 % _lot_A d'O'Hara »).
- **Une story qui ajoute ou change un écran ajoute ses données de démo** à ce remplissage
  (règle `01-ecrans/implementation-ui.md`).

Anchor: src/modules/clients-chantiers/test/fabriques.ts
