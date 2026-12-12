# ERP Audiovisuel

Un ERP « maison » pour une TPE du bâtiment (électricité, audiovisuel) : l'équipe se connecte,
tient ses clients et ses chantiers, son catalogue et son stock, chiffre des devis à partir
d'ouvrages types, les envoie en PDF et se fait payer en ligne ; un agent IA peut y lire et
écrire par un serveur MCP. Le périmètre complet est dans `docs/prd.md`, découpé en stories
dans `docs/stories.md`.

**Où en est le produit** : la connexion de l'équipe (installation de l'entreprise, sessions,
verrou après 5 échecs) et la gestion des clients (liste paginée, recherche, fiche, création)
sont construites, dans la coque du design system. Les chantiers, le catalogue, les devis, le
PDF et le paiement suivent, story par story.

Stack : Next.js 16 (App Router), TypeScript, PostgreSQL 17 et Drizzle, Zod, Tailwind CSS et
shadcn/ui ; tests avec Vitest et Playwright ; qualité avec Biome, dependency-cruiser et jscpd.
Interface et messages en français.

Les commandes ci-dessous s'écrivent dans un terminal **bash** (Git Bash sous Windows). Une
commande qui pose une variable pour elle seule (`NOM=valeur commande`) a son équivalent
PowerShell indiqué juste dessous.

## 1. Prérequis

| Outil | Version | Pourquoi |
|---|---|---|
| Node.js | 24 ou plus récent (l'image Docker utilise Node 26) | exécuter l'application et les scripts |
| pnpm | **12.21.0** (`npm install -g pnpm@12.21.0`) | gestionnaire de paquets du projet (`packageManager` de `package.json`) |
| Docker Desktop | récent, démarré | la base PostgreSQL 17 locale, et l'image de production |
| Git | récent | récupérer le code ; les hooks du projet tournent à chaque commit |
| gitleaks | récent (`winget install Gitleaks.Gitleaks` ou `brew install gitleaks`) | **obligatoire pour commiter** : le hook refuse un commit sans lui (recherche de secrets) |

## 2. Récupérer le code et installer les dépendances

```bash
git clone https://github.com/Nyulga/ERP-maison.git
cd ERP-maison
pnpm install --frozen-lockfile
```

`pnpm install` installe aussi les hooks git (Husky, dossier `.husky/`).

## 3. Démarrer la base de données

```bash
docker compose up -d
```

Lance PostgreSQL 17 sur `localhost:5432` (utilisateur `erp`, mot de passe `erp`, ADR 023).
Au premier démarrage, il crée la base de développement `erp` et la base des tests
d'intégration `erp_test` (`docker/postgres-init/`). Les bases `erp_e2e` (tests de bout en
bout) et `erp_demo` (démonstration) sont créées par leur propre script de remise à zéro.
Les données restent dans le volume Docker `erp-postgres-17` d'un démarrage à l'autre.

**Le port 5432 doit être libre.** Si un autre PostgreSQL tourne déjà sur la machine (installé
en service, ou un autre conteneur), `docker compose up -d` échoue avec une erreur de port déjà
utilisé : arrêter cet autre serveur avant, puis relancer la commande. Pour vérifier qui occupe
le port : `netstat -ano | findstr :5432` sous Windows, `lsof -i :5432` sous macOS ou Linux.

## 4. Le fichier d'environnement

```bash
cp .env.example .env.local
```

Puis ouvrir `.env.local` et remplir les quatre variables `INSTALLATION_*`. **`.env.local`
n'est jamais versionné** (il est dans `.gitignore`, et le hook refuse de le commiter) ; aucun
vrai secret ne va dans `.env.example`.

| Variable | Rôle | Valeur locale |
|---|---|---|
| `DATABASE_URL` | la base de l'application (`pnpm dev`, migrations, installation) | `postgres://erp:erp@localhost:5432/erp` (déjà rempli) |
| `DATABASE_URL_TEST` | la base des tests d'intégration ; remplace `DATABASE_URL` pendant `pnpm test` | `postgres://erp:erp@localhost:5432/erp_test` (déjà rempli) |
| `DATABASE_URL_E2E` | la base des tests de bout en bout, lue par sa remise à zéro | `postgres://erp:erp@localhost:5432/erp_e2e` (déjà rempli) |
| `DATABASE_URL_DEMO` | la base de démonstration, lue par sa remise à zéro | `postgres://erp:erp@localhost:5432/erp_demo` (déjà rempli) |
| `INSTALLATION_ENTREPRISE_NOM` | nom de l'entreprise créée à l'installation | à choisir, par exemple `Mon entreprise` |
| `INSTALLATION_CHEF_NOM` | nom du chef d'entreprise, premier compte | à choisir |
| `INSTALLATION_CHEF_EMAIL` | e-mail de connexion du chef | à choisir |
| `INSTALLATION_CHEF_MOT_DE_PASSE` | mot de passe initial du chef, **12 caractères au moins** | à choisir ; ne le mettre nulle part ailleurs |

Les variables `INSTALLATION_*` ne servent qu'à l'installation : le serveur démarre sans
elles (ADR 018). Toute variable est lue par un seul fichier, `src/core/env.ts`.

## 5. Créer les tables et le premier compte

```bash
pnpm db:migrate
pnpm exec tsx scripts/installer.ts
```

`pnpm db:migrate` applique les migrations de `drizzle/` à la base `erp`. L'installation crée
l'entreprise, ses réglages par défaut (65,00 € HT de l'heure, TVA 20 %) et le chef
d'entreprise à partir des variables `INSTALLATION_*` ; elle refuse de tourner une seconde
fois si une entreprise existe déjà.

## 6. Démarrer l'application

```bash
pnpm dev
```

Ouvrir <http://localhost:3000> et se connecter avec `INSTALLATION_CHEF_EMAIL` et
`INSTALLATION_CHEF_MOT_DE_PASSE`. `Ctrl+C` arrête le serveur.

## 7. La base de démonstration

Pour regarder les écrans avec assez de données (un chef et assez de clients pour remplir trois
pages de la liste, avec des noms longs, accentués et des fiches incomplètes) :

```bash
pnpm exec tsx scripts/reinitialiser-base-demo.ts
DATABASE_URL=postgres://erp:erp@localhost:5432/erp_demo pnpm dev
```

PowerShell, seconde ligne : `$env:DATABASE_URL="postgres://erp:erp@localhost:5432/erp_demo"; pnpm dev`

Le premier script vide `erp_demo`, la migre et la remplit (il refuse toute autre base). Compte
de démonstration, fictif : **`chef-demo@example.com`**, mot de passe **`mot-de-passe-demo`**.

## 8. Les tests

La base doit tourner (`docker compose up -d`). Chaque commande se termine d'elle-même.

| Ce qu'on vérifie | Commande |
|---|---|
| Tests unitaires (sans base) | `pnpm exec vitest run --exclude "**/*.int.test.ts"` |
| Remise à zéro de `erp_test` (vide, migre, données de test) | `pnpm exec tsx scripts/reinitialiser-base-test.ts` |
| Tests d'intégration (vraie base `erp_test`, chaque test dans une transaction annulée) | `pnpm exec vitest run .int.test.ts` |
| Unitaires et intégration ensemble | `pnpm test` |
| Migrations : toutes rejouées depuis zéro sur une base jetable, aucun schéma sans sa migration | `pnpm exec tsx scripts/verifier-migrations.ts` |

### Tests de bout en bout (Playwright, Chromium)

```bash
pnpm exec playwright install chromium
pnpm exec tsx scripts/reinitialiser-base-e2e.ts
DATABASE_URL=postgres://erp:erp@localhost:5432/erp_e2e PORT=3100 pnpm test:e2e
```

PowerShell, dernière ligne :
`$env:DATABASE_URL="postgres://erp:erp@localhost:5432/erp_e2e"; $env:PORT="3100"; pnpm test:e2e`

- La première ligne télécharge le navigateur de Playwright, une seule fois par poste.
- La deuxième remet `erp_e2e` à zéro : à refaire **avant chaque passage**, sinon le client
  créé par le passage précédent fait échouer le suivant (doublon refusé).
- La troisième lance les parcours ; Playwright démarre lui-même l'application sur le port
  `PORT`. **`DATABASE_URL` doit désigner `erp_e2e`** : l'installation de l'entreprise de test
  refuse toute autre base.
- **Le piège du port 3000** : si un serveur tourne déjà sur le port choisi (un `pnpm dev`
  oublié, par exemple sur la base de démo), Playwright le **réutilise** au lieu d'en démarrer
  un, et les tests tournent contre la mauvaise base. D'où `PORT=3100` ; choisir un port libre.

### Tests instables

```bash
PORT=3100 pnpm exec tsx scripts/chercher-tests-instables.ts
```

PowerShell : `$env:PORT="3100"; pnpm exec tsx scripts/chercher-tests-instables.ts`

Rejoue chaque test Vitest 5 fois, puis la suite de bout en bout 3 fois, chaque passage sur une
base `erp_e2e` remise à zéro ; s'arrête au premier rouge et dit lequel. Il refuse de partir si
le port est occupé. Plusieurs minutes : à lancer quand un test casse sans raison.

## 9. Qualité et build

```bash
pnpm verifier
pnpm typecheck
pnpm build
```

- `pnpm verifier` : Biome (lint et format, tailles et complexité), dependency-cruiser
  (frontières entre couches, cycles), jscpd (duplication) et un contrôle maison (aucune règle
  désactivée, aucun test sauté, aucun nom fourre-tout, environnement lu au seul
  `src/core/env.ts`).
- `pnpm typecheck` : TypeScript, sans rien produire.
- `pnpm build` : le build de production de Next.js. Il n'a besoin ni de la base ni de
  `DATABASE_URL` : la connexion s'ouvre à la première requête.

### Image Docker de production

```bash
docker build -t erp-audiovisuel .
docker run -d --name erp-audiovisuel -p 8080:8080 -e DATABASE_URL=postgres://erp:erp@host.docker.internal:5432/erp erp-audiovisuel
curl -I http://localhost:8080/
docker rm -f erp-audiovisuel
```

L'image (`Dockerfile`, ADR 009) se construit sans base. Le conteneur écoute sur le port 8080 ;
`host.docker.internal` désigne le poste depuis le conteneur. `curl -I` doit répondre
`307` vers `/connexion` (aucune session). La dernière ligne arrête et retire le conteneur.

## 10. Contribuer : branches, hooks, règles

- **Branches** : le travail atterrit sur `dev` ; `main` ne s'atteint que par une pull request
  `dev → main`, jamais par un push direct. Une story se fait sur `feature/<id>` dans son
  dossier `.worktrees/<id>/`, une tâche sans changement de comportement sur `chore/<id>`.
- **Méthode** : tout changement passe par le pipeline zero-to-prod décrit dans `AGENTS.md`
  (recherche, plan validé, tests d'acceptation d'abord, revue, livraison) ; les réglages et
  conventions du projet sont dans `AGENTS.local.md`.
- **Avant chaque commit** (hook `.husky/pre-commit`) : refus sur `main`, refus de fichiers
  suivis modifiés mais non indexés, refus d'un `.env*` indexé (sauf `.env.example`), refus de
  `package.json` sans `pnpm-lock.yaml` ; puis `pnpm verifier`, `pnpm typecheck`, les tests
  unitaires et `gitleaks`.
- **Message de commit** (hook `commit-msg`, commitlint) : `type(portée): message` en français,
  types `feat`, `fix`, `test`, `chore`, `docs`, `refactor`, `revert`.
- **Avant chaque push** (hook `pre-push`) : copie de travail propre, puis `pnpm verifier`,
  `pnpm typecheck`, `pnpm build` et `pnpm test` (base démarrée).
- Jamais `--no-verify`. Un secret ne va que dans `.env.local`.

## 11. Où sont les décisions

| Quoi | Où |
|---|---|
| Ce qu'on construit et pourquoi | `docs/prd.md` |
| Le découpage en stories, avec leurs critères d'acceptation | `docs/stories.md` |
| L'architecture en une page | `docs/architecture.md` |
| Chaque choix structurant, avec les options écartées (ADR 001 à 026) | `docs/decisions/` |
| Les règles de code, par couche, et ce que couvre chacune | `.claude/rules/` (index : `.claude/rules/RULES-INDEX.md`) |
| La stratégie de tests : règles protégées, niveau de test, définition de fini | `.claude/rules/tests/strategie.md` |
| Le design system : direction, jetons, composants, gabarits | `docs/design-system.md` ; vitrines dans `docs/design/` ; direction : ADR 025 |
| Le déploiement (Scaleway, points ouverts) | `docs/deployment.md` |
| Les fondations vérifiées (chaque contrôle, sa commande, son résultat) | `docs/foundation.md` |
| Le plan, la revue et la recherche de chaque story | `docs/plans/`, `docs/reviews/`, `docs/research/` |

## 12. La landing

`landing/` contient la page d'accueil publique du produit, **Panorama-3D** (« Travéo · Du
chantier au paiement »), retenue à la leçon DS-07. C'est une page statique indépendante de
l'application : ouvrir `landing/index.html` dans un navigateur (double-clic), sans serveur ni
installation. Elle n'est pas encore en ligne : le produit d'abord, la landing au lancement
(ADR 026). Elle embarque three.js, sous licence MIT (`landing/assets/three-LICENSE.txt`).
