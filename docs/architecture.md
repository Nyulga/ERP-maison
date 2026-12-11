# Architecture — ERP maison

## Starting point
Nouveau projet : dépôt sans code au départ. Stack recommandée puis validée par le PO le
2026-12-11 ; les choix du PO (`docs/choix.md`, ADR 001 à 004) sont repris sans écart.

## Stack

| Brique | Choix | Décision |
|---|---|---|
| Architecture | monolithe modulaire léger | `docs/choix.md` |
| Langage, framework | TypeScript, Next.js 16 (App Router), React 19 | ADR 005 |
| Base de données | PostgreSQL (17 en local) | ADR 003, 023 |
| Accès aux données | Drizzle ORM, pilote `pg` ; migrations drizzle-kit | ADR 003 |
| Authentification | sessions en base, jetons MCP opaques hachés | ADR 001 |
| Code d'authentification | écrit par nous : argon2id + `@oslojs/crypto` (installés par s01) | ADR 006 |
| Autorisation | RBAC à 3 rôles, cloisonnement par entreprise | ADR 002 |
| Validation des saisies | Zod | ADR 005 |
| E-mail | Brevo, React Email (installés par s07) | ADR 004 |
| Qualité | Biome, dependency-cruiser, jscpd, TypeScript (`pnpm verifier`) | ADR 007, ADR 010 |
| Hooks git | Husky, commitlint, gitleaks | ADR 011, ADR 012 |
| Garde-fous de l'agent | permissions et hooks Claude Code (`.claude/`) | ADR 012 |
| Tests | Vitest (unitaires et intégration sur PostgreSQL), Playwright | ADR 007 |
| Hébergement | Scaleway `fr-par` : Serverless Containers + PostgreSQL géré | ADR 009 |
| PDF du devis | **non choisi** — décidé par s07 | — |
| Prestataire de paiement | **non choisi** — décidé avant s14 | — |
| SDK MCP | **non installé** — ajouté par s12 | — |

## Repo structure

```
src/
  app/                  porte « écrans » : pages et actions serveur, minces
  modules/<domaine>/    equipe, clients-chantiers, catalogue-stock, ouvrages, devis,
                        paiement — créés par la première story qui en a besoin
  core/                 couche commune : env.ts, db/ (client, table entreprises),
                        resultat.ts (résultat typé), recherche.ts (sans casse ni
                        accents), horloge.ts, journal.ts, crypto/ (argon2id, jeton,
                        SHA-256)
  adapters/             prises remplaçables : e-mail (s07), paiement (s14)
  assemblage/           création et assemblage des dépendances : base.ts (connexion
                        unique), schema.ts (schéma agrégé pour drizzle-kit),
                        equipe.ts, clients-chantiers.ts (services), session.ts
                        (exigerSession, cookie) ; importé seulement par app/ et les tests
scripts/                installer.ts (installation de l'entreprise),
                        reinitialiser-base-e2e.ts (base erp_e2e), contrôles
e2e/                    tests Playwright, un fichier par parcours
drizzle/                migrations SQL générées, versionnées
docker/postgres-init/   création de la base de test locale
docker-compose.yml      PostgreSQL local
Dockerfile              image de production (sortie standalone)
```

Détail et règles d'import : ADR 008 ; `assemblage/` : ADR 010.

## Patterns & conventions
La version applicable par un agent est dans `AGENTS.local.md`, « Project conventions »,
et dans les règles de zone `.claude/rules/`.

- Une règle métier vit dans `modules/<domaine>/<domaine>.service.ts`, jamais dans une page.
- L'accès aux données passe par `<domaine>.repository.ts` ; le filtre par entreprise est
  posé par la couche commune (ADR 002).
- Un module n'en importe un autre que par son `index.ts` ; il n'écrit que dans ses
  tables. Vérifié par `pnpm boundaries`.
- Un service reçoit son repository et ses adaptateurs en paramètre ; ils sont créés dans
  `src/assemblage/` (ADR 010).
- Principes communs et limites chiffrées : `.claude/rules/00-general/principes.md`, vérifiés par
  `pnpm verifier`.
- Hooks git (Husky) : `pnpm verifier`, `pnpm typecheck` et gitleaks avant chaque commit,
  commitlint sur le message, `pnpm build` et `pnpm test` avant chaque push (ADR 011) ;
  copie de travail identique à ce qui est commité ou poussé (ADR 012).
- Un écran n'importe ni `src/assemblage/base.ts`, ni `pg`, ni `drizzle-orm` ; un
  `*.service.ts` n'importe aucune infrastructure (`pnpm boundaries`, ADR 012).
- Garde-fous de l'agent : permissions dans `.claude/settings.json`, hooks
  `.claude/hooks/proteger-fichiers.mjs` et `.claude/hooks/formater.mjs` (ADR 012).
- Messages d'erreur et interface en français.

## Data model
Le modèle naît story par story ; chaque table de données d'entreprise porte l'entreprise
(PRD, ADR 003).

Tables posées par s01 (`src/modules/equipe/equipe.schema.ts`, ADR 018) ; `entreprises`,
unité du cloisonnement, vit depuis s02 dans `src/core/db/entreprises.schema.ts` (ADR 019),
seul le module `equipe` l'écrit :

| Table | Contenu | Clés |
|---|---|---|
| `entreprises` | nom | `id` (uuid) |
| `reglages` | taux horaire en centimes HT, TVA en points de base | `entreprise_id` (1-1) |
| `membres` | e-mail (minuscules, unique sur l'instance), nom, rôle (3), empreinte argon2id, actif | `id`, index sur `entreprise_id` |
| `sessions` | empreinte SHA-256 du jeton, membre, entreprise, expiration (8 h glissantes) | `empreinte`, index sur `membre_id` et `entreprise_id` |
| `tentatives_connexion` | e-mail normalisé, échecs, verrouillé jusqu'à (AC7), dernier essai (fenêtre de 15 min, purge à la connexion, ADR 022) | `email`, sans clé étrangère |

Table posée par s02 (`src/modules/clients-chantiers/clients-chantiers.schema.ts`) :

| Table | Contenu | Clés |
|---|---|---|
| `clients` | nom, `nom_recherche` (minuscules, sans accents, ADR 020), e-mail (minuscules), téléphone, rue, code postal, ville | `id`, `entreprise_id` (cascade), index sur `entreprise_id`, unique `(entreprise_id, email)`, index `(entreprise_id, nom_recherche)` |

**Installation** : `pnpm exec tsx scripts/installer.ts` crée l'entreprise, ses réglages
par défaut (65 € HT de l'heure, TVA 20 %) et le chef d'entreprise, à partir des variables
`INSTALLATION_*` ; refusée si une entreprise existe (ADR 018).

Entités attendues, d'après le découpage :

| Module | Entités | Story |
|---|---|---|
| equipe | entreprise, réglages (taux horaire, TVA), membre, session, jeton MCP, trace | s01, s16, s12 |
| clients-chantiers | client, chantier | s02, s03 |
| catalogue-stock | produit, mouvement de stock | s04, s09, s11 |
| ouvrages | ouvrage type, ligne d'ouvrage | s05 |
| devis | devis, ligne de devis (prix figés) | s06 → s08 |
| paiement | lien de paiement, encaissement | s14, s15 |

## Integration points
- **Authentification** : interne (ADR 001, 006, 018) ; la session est vérifiée par
  `exigerSession()` (`src/assemblage/session.ts`), jamais par un `proxy.ts` seul.
- **E-mail** : Brevo, derrière `adapters/` (ADR 004) — s07, s14.
- **Paiement** : prestataire non choisi, derrière `adapters/` ; notification reçue sur une
  route dédiée, signature vérifiée — s14, s15.
- **MCP** : route `app/api/mcp`, jetons de l'ADR 001 — s12, s13.

## Target environment
Application web : serveur Node dans un conteneur, utilisée dans un navigateur de bureau.
Environnements et déploiement : `docs/deployment.md`.

## Design / UX
Écrans de bureau en français, posés par `/ztp-design-system` puis story par story.
Parcours central : chantier → devis depuis un ouvrage type → confrontation au stock →
envoi au client.
