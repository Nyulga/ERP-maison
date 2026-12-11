---
paths:
  - "**/src/**/*.test.ts"
  - "**/e2e/**"
  - "**/scripts/chercher-tests-instables.ts"
---
# Tests instables — un test qui passe ou casse sans que le code change (ST-99)

## Fichiers couverts
Tous les tests (Vitest et Playwright) et leur recherche, `scripts/chercher-tests-instables.ts`.

## Ce qu'on teste, et comment
- Une commande, `Test flaky` : `pnpm exec tsx scripts/chercher-tests-instables.ts`
  (`docker compose up -d`, `DATABASE_URL` sur `erp_e2e`, port 3000 libre). S'arrête au premier
  rouge et dit lequel, code 1 :
  1. Vitest, unitaire et intégration : `vitest run --repeats 4`, chaque test **5 fois**
     (vérifié : `--repeats N` = 1 passage + N répétitions).
  2. E2E : **3 passages complets**, chacun précédé de `Sandbox reset`. Garde : `erp_e2e` d'un
     serveur local seulement (`scripts/base-locale.ts`), port libre (Playwright réutiliserait
     un ancien serveur).
- **Quand** : un test a cassé une fois sans raison visible ; avant de livrer une story qui
  ajoute un test lent, concurrent ou dépendant de l'heure ; à la demande. Jamais dans la
  boucle de code : la suite Vitest 5 fois et l'E2E 3 fois.
- Un test trouvé instable : **le réparer** (cause habituelle : heure réelle au lieu de
  l'horloge injectée, ordre non trié, donnée partagée entre tests, attente fixe au lieu d'une
  attente sur un effet), puis relancer `Test flaky` ; pas réparable tout de suite : **ouvrir
  une issue** avec le fichier, le nom du test et la sortie du passage rouge.

## Ce qu'on n'y teste pas
- Pas de `retries` pour masquer un test instable : `playwright.config.ts` n'en accorde qu'en
  CI (`retries: 1`), et un test « flaky » à la relance reste un défaut à réparer.
- Jamais `.skip`, `.todo`, `.fails` ni désactivation : `pnpm verifier` les refuse (`principes`).
- Pas de `--repeat-each` sur une même base E2E : un spec qui crée des données les recrée, et
  le refus du doublon passe pour une instabilité. Ce n'est pas un test instable, c'est un spec
  qui suppose une base neuve — ce que `Sandbox reset` lui donne.

## Exemple
Le 2026-12-11, `pnpm test:e2e --repeat-each=3` sur une même base : `e2e/clients.spec.ts` rouge
aux répétitions 2 et 3 (« Un client utilise déjà cet e-mail. ») — faux rouge de données. Avec
`Test flaky` : Vitest 14 fichiers, 30 tests × 5 verts ; E2E 3 passages × 4 tests verts ; code 0.

Anchor: scripts/chercher-tests-instables.ts, playwright.config.ts
