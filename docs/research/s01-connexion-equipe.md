# Research — Story s01-connexion-equipe

Worktree : `D:/Projets/ERP-Audiovisuel/.worktrees/s01-connexion-equipe`, branche
`feature/s01-connexion-equipe`, amorcé par `scripts/preparer-worktree.mjs` (`.env.local`
copié, dépendances installées, hooks git présents). Découpage validé
(`docs/reviews/stories.md:126` : `Stories ready: yes`).

## The five structuring facts
1. **Rien n'existe encore côté métier** : aucun module (`src/modules/` = `.gitkeep`), aucune
   table (`src/core/db/schema.ts:5` = `export {}`), aucune migration
   (`drizzle/meta/_journal.json` : `"entries":[]`). **Migration : oui**, la première du
   projet (entreprise, réglages, membre, session) → commit de migration séparé.
2. **Dépendances à ajouter** (ADR 006, ADR 016) : `@node-rs/argon2` 2.2.2,
   `@oslojs/crypto` 1.0.1, `@oslojs/encoding` 1.1.0, `server-only` 0.0.1 (versions du
   registre au 2026-12-11). Ajout de dépendance = piste `full` (confirmé).
3. **AC6 « après installation » n'a aucun mécanisme** : pas de script d'installation ni de
   données initiales ; et `package.json` est **protégé en écriture directe** par le hook de
   l'agent (ADR 012-014) : un nouveau script npm (`db:installer`…) exige que le PO lève la
   protection. Un `node scripts/<nom>.mjs` ne l'exige pas (`scripts/` n'est protégé que pour
   `verifier-desactivations.mjs` et `preparer-worktree.mjs`).
4. **Next.js 16 a renommé `middleware` en `proxy`**
   (`node_modules/next/dist/docs/app/api-reference/file-conventions/middleware.md:11`) et
   son guide d'authentification dit : le Proxy ne fait qu'une vérification **optimiste** du
   cookie, la vraie vérification se fait au plus près des données, dans une couche d'accès
   (`verifySession()`) (`.../guides/authentication.md:1032`, `:1120`, `:1130-1146`).
   `cookies()` est **asynchrone** (`.../functions/cookies.md:6`, `:67`).
5. **`src/assemblage/base.ts:7-9` crée le pool et lit l'environnement dès l'import** : tout
   fichier qui l'importe (page, action) exige `DATABASE_URL` au chargement, y compris dans un
   test. Les tests d'intégration doivent passer par `creerBase(url)`
   (`src/core/db/client.ts:8`), pas par l'assemblage.

## Target story
s01-connexion-equipe — Se connecter à l'ERP (complexité 4, aucune dépendance).
- AC1 — identifiant + mot de passe corrects → accès, nom et rôle affichés.
- AC2 — mot de passe incorrect → refus, aucune session, message identique que l'identifiant
  existe ou non.
- AC3 — requête vers une donnée d'entreprise sans session valide → refusée **côté serveur**.
- AC4 — aucune lecture/écriture d'une autre entreprise, même avec son identifiant.
- AC5 — la déconnexion invalide la session ; la réutiliser est refusé.
- AC6 — après installation : l'entreprise, un compte chef d'entreprise, et les réglages
  taux horaire + taux de TVA avec une valeur par défaut, **affichée** dans l'application.

## Current state of the code
| Fichier | Rôle aujourd'hui |
|---|---|
| `src/core/env.ts:5-12` | Zod : `DATABASE_URL`, `NODE_ENV` ; seul lecteur de `process.env` |
| `src/core/db/client.ts:8-11` | `creerBase(url)` → `{ db, fermer }`, schéma agrégé |
| `src/core/db/schema.ts:5` | vide, réexportera `@/modules/equipe/equipe.schema` |
| `src/assemblage/base.ts:7-9` | instance unique `base` + `fermerBase` (import = connexion) |
| `src/app/page.tsx`, `layout.tsx` | page d'accueil « en construction », `lang="fr"` |
| `e2e/accueil.spec.ts` | titre + `lang="fr"` de l'accueil |
| `drizzle.config.ts` | schéma `./src/core/db/schema.ts`, sortie `./drizzle` |

## Anchor points
- **Module** `src/modules/equipe/` (domaine nommé par ADR 008 et `AGENTS.local.md`) :
  `equipe.schema.ts`, `equipe.repository.ts`, `equipe.service.ts`, `equipe.validation.ts`,
  `index.ts`, et réexport dans `src/core/db/schema.ts`.
- **Session** dans la couche commune `src/core/` (ADR 002 : rôle et entreprise vérifiés par
  la couche commune) : lecture du cookie + contexte `{ membre, entreprise, role }`.
- **Écrans** : `/connexion` (formulaire, action serveur), déconnexion (action serveur),
  accueil protégé affichant nom et rôle et les réglages (AC1, AC6). Routes en français
  (ADR 015). Pas de style : décision du PO du 2026-12-11 (design au cours DS-06).
- **Proxy** optionnel `src/proxy.ts` : redirection optimiste vers `/connexion` ; jamais la
  seule défense (fait 4).
- **Assemblage** `src/assemblage/` : branchement repository → service.

## Verified APIs / functions
- `creerBase(url: string): { db, fermer }` — `src/core/db/client.ts:8`.
- `lireEnvironnement(source?)` — `src/core/env.ts:16` ; lève `Error` en français.
- `cookies()` async, lecture en Server Component, écriture en action serveur/route —
  `node_modules/next/dist/docs/app/api-reference/functions/cookies.md:6`.
- `proxy.ts` à côté de `app/` (donc `src/proxy.ts`) — `.../file-conventions/proxy.md:24`.
- `server-only` : `import 'server-only'` — `.../getting-started/server-and-client-components.md:564-569`.
- Scripts existants : `db:generate`, `db:migrate`, `test`, `test:e2e`, `typecheck`,
  `verifier` — `package.json:5-18`.

## Traps & constraints
- **Règles qui s'appliquent pour la première fois** (sans ancre de code jusqu'ici) :
  `securite/sessions-et-jetons` (argon2id, SHA-256, temps constant, cookie `HttpOnly`/
  `Secure`/`SameSite=Lax`, nouvelle session à chaque connexion, message identique, membre
  actif à chaque requête), `securite/cloisonnement-et-roles` (entreprise de la session,
  jamais de la saisie), `securite/secrets-et-donnees-sensibles` (`server-only`, rien de
  sensible renvoyé ni journalisé), `02-modules/validation-et-erreurs` (résultat typé),
  `02-modules/base-et-performance` (index sur l'entreprise et les clés étrangères),
  `02-modules/montants-et-dates` (taux horaire = **entier de centimes**). s01 pose leurs
  ancres de code.
- **`server-only` et Vitest** : le paquet lève une erreur hors de Next.js ; ADR 016 impose
  à la première story qui l'utilise de le rendre résoluble par Vitest. `vitest.config.ts` est
  **protégé** par le hook de l'agent → la solution ne doit pas exiger de l'éditer, ou le PO
  lève la protection (question ouverte 5).
- **Identifiant global** : à la connexion, l'entreprise est inconnue ; l'identifiant doit
  donc être **unique pour toute l'instance**, pas par entreprise (horizon SaaS du PRD).
- **AC4 avec une seule entreprise** : le test d'intégration doit créer une seconde
  entreprise ; règle `tests-par-couche` : un cas « autre entreprise » par requête.
- **Ordre des stories** : s16 (désactivation, AC8) s'appuie sur la colonne « actif » et sur
  la vérification à chaque requête : les poser dès s01 évite une reprise.
- **Pre-commit** : refuse `package.json` indexé sans `pnpm-lock.yaml` (`pnpm add` modifie
  les deux : OK). `drizzle/` est protégé en **écriture directe** par le hook, mais
  `pnpm db:generate` l'écrit par commande : OK ; une migration ne se modifie pas à la main.
- **Sandbox** : port de la story 3001 (`Sandbox port base: 3000` + 1) ; `Sandbox schema: —`
  → base de développement et base de test partagées avec le dossier principal (aucune autre
  story en cours).
- **Budget de tests** : 25 ; un seul spec de bout en bout.

## Open questions
1. **Identifiant** : adresse e-mail ou nom d'utilisateur ? (unique sur l'instance dans les
   deux cas ; l'e-mail servira plus tard à s07/s14 côté client, pas côté membre).
2. **Installation (AC6)** : comment l'entreprise, le chef et son mot de passe initial
   sont-ils créés ? Proposition : `node scripts/installer.mjs` lit le nom de l'entreprise,
   l'identifiant et le mot de passe du chef dans `.env.local` (variables documentées dans
   `.env.example`), refuse de tourner si l'entreprise existe déjà. Alternatives : saisie
   interactive ; mot de passe généré et affiché une fois.
3. **Valeurs par défaut** : taux horaire (ex. 45,00 € = 4500 centimes ?) et TVA (20 % ?
   stocké en points de base, 2000 ?) — valeurs à fixer par le PO.
4. **Limitation des essais de connexion** : la règle `sessions-et-jetons` la renvoie à
   « s01 ou s16 » ; aucun AC de s01 ne la porte. L'inclure dans s01 (critère ajouté par le
   PO) ou la laisser à une story dédiée ?
5. **`server-only` sous Vitest** : alias dans `vitest.config.ts` (fichier protégé → geste du
   PO) ou `server-only` posé seulement dans les fichiers jamais importés par un test.
6. **Durée de session** : expiration (ex. 8 h glissantes, 30 jours ?) — aucun AC ne la fixe.

## Real complexity
Notée 4 ; verdict **4**. Sécurité, première migration, quatre dépendances, mécanisme
d'installation à créer et première application des règles de sécurité : c'est le socle,
mais le périmètre reste borné (6 AC, un module, trois écrans). Pas de découpage.

## Split proposal
Non requise.
