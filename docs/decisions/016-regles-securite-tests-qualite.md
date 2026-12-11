# ADR 016 — Règles de sécurité, de tests et de qualité

- Status: accepted
- Date: 2026-12-11
- Scope: framing (chore rules-par-couche, extension)

## Context

L'ADR 015 a fixé les conventions de flux, de validation, d'erreurs, de journal, de cache et
de routes. Le PO étend le même chore à dix règles de plus : la forme des tests par couche,
les données de test, la sécurité (cloisonnement, entrées et sorties, secrets, sessions,
points d'entrée externes) et la qualité (montants et dates, base et performance,
formulaires accessibles). Plusieurs de ces points n'étaient fixés par aucun ADR ; d'autres
appliquent les ADR 001, 002 et 006 dans le code. Ces règles sont listées dans
`.claude/rules/RULES-INDEX.md`. Aucune n'a encore d'ancre de code : s01, s02, s06, s12 et
s15 les posent.

## Decision

1. **Tests** : une règle métier testée une fois, à sa couche. Service : faux repository en
   mémoire qui implémente la même interface. Repository : vraie base de test, chaque test
   dans une transaction annulée, cas « autre entreprise » par requête. Calculs purs : tableau
   de cas. Écrans et actions : l'e2e de la story.
2. **Données de test** : fabriques par domaine avec surcharges explicites, aucune donnée
   aléatoire, horloge injectée, aucune donnée personnelle réelle, chaque test crée ses
   données.
3. **Cloisonnement** : l'entreprise vient de la session, jamais de la saisie ; le rôle est
   vérifié côté serveur à chaque action et route (application de l'ADR 002).
4. **Entrées et sorties** : toute entrée passe par le schéma Zod du module avant toute
   logique métier (appelé par le service, ADR 015) ; pas de SQL concaténé ; pas de
   `dangerouslySetInnerHTML` ; document client construit depuis un objet de vue sans prix
   d'achat ni marge (s07 AC2) ; aucune erreur interne affichée.
5. **Secrets** : `import "server-only"` en tête des modules réservés au serveur ; aucun
   secret en `NEXT_PUBLIC_*` ; ni mot de passe, ni jeton, ni session, ni donnée personnelle
   d'un client vers le client ou le journal.
6. **Sessions et jetons** : les ADR 001 et 006 appliqués (argon2id, SHA-256, temps
   constant, cookie `HttpOnly`/`Secure`/`SameSite=Lax`, session neuve à la connexion,
   message d'échec identique, membre actif à chaque requête). La limitation des essais
   comble le manque noté par l'ADR 006 ; son mécanisme est décidé par s01 ou s16.
7. **Points d'entrée externes** (MCP, notification de paiement) : authentifier d'abord,
   idempotence des notifications, chaque appel tracé sans secret, rien de révélé à un
   appelant non authentifié.
8. **Montants et dates** : centimes entiers, une seule fonction d'arrondi, quantités avec
   unité, UTC stocké, `Europe/Paris` affiché, horloge injectée dans les services.
9. **Base et performance** : pas de N+1, listes paginées, index sur l'entreprise et les clés
   étrangères, transaction pour toute écriture multiple (s13 AC6), migration destructive en
   deux livraisons (`docs/deployment.md`).
10. **Formulaires accessibles** : label, erreur reliée et annoncée, clavier, champs
    obligatoires marqués ; le détail visuel attend le design system (DS-05).

Hors règles, notés : les en-têtes HTTP de sécurité (CSP, HSTS, `frame-ancestors`)
relèvent de `next.config.ts` (fichier protégé) et d'un chore de déploiement ; l'audit des
dépendances (`pnpm audit`) relève de la CI (jalon 05).

## Considered options

- Service testé avec des **mocks** (`vi.fn`, `vi.spyOn`) — rejeté : un mock rejoue la
  clause au lieu de l'évaluer et fige les appels internes ; un faux en mémoire qui
  implémente l'interface se comporte comme un repository.
- Base de test **vidée entre les tests** (`TRUNCATE`) — rejeté : plus lent, et la base de
  test est partagée par les worktrees ; la transaction annulée ne laisse rien.
- Données de test **aléatoires** (faker) — rejeté : un échec non reproductible, et une
  dépendance de plus.
- Montants en **euros à virgule flottante** — rejeté : `0,1 + 0,2 ≠ 0,3`, des centimes
  perdus sur un devis. Une **bibliothèque décimale** — rejetée : une dépendance pour ce
  que des entiers font exactement.
- Dates stockées en **heure locale** — rejeté : ambiguës au changement d'heure.
- Limitation des essais **décidée ici** — rejeté : le mécanisme (base, mémoire, délai)
  dépend du code de s01 ou s16 ; la règle impose le principe, la story choisit.

## Consequences

- Plus simple : une forme unique par couche de test ; les failles classiques (fuite entre
  entreprises, injection, secret côté client, centime perdu) ont une règle à citer en revue.
- Plus dur : chaque service reçoit une horloge en plus de son repository.
- À surveiller :
  - `server-only` n'est pas installé : Next.js le gère sans le paquet, mais Vitest et
    `drizzle-kit` ne le résolvent pas (le paquet NPM lève une erreur hors de Next.js). La
    première story qui l'applique le rend résoluble pour Vitest dans son plan ; les
    fichiers `*.schema.ts`, lus par `drizzle-kit`, en restent exempts.
  - `src/modules/equipe/` et `src/app/api/` n'existent pas encore : les règles sessions et
    points d'entrée portent pour l'instant le chemin parent, avec une phrase qui les
    limite ; à resserrer quand le dossier existe.
