# ADR 005 — Stack applicative : TypeScript et Next.js (App Router)

- Status: accepted
- Date: 2026-12-11
- Scope: framing

## Context

Il faut choisir le langage et le framework du monolithe modulaire (`choix.md`,
Architecture). Ce qui pèse sur ce choix :

| Source | Ce que ça exige |
|---|---|
| ADR 003 | Drizzle impose **TypeScript** |
| `choix.md`, Architecture | une application, un déploiement ; trois portes minces (écrans, MCP, notification de paiement) qui appellent les mêmes fonctions métier |
| ADR 001 | des sessions gardées en base, relues à chaque requête : il faut du code serveur à chaque requête |
| ADR 004 | si la stack est en React, les e-mails se font avec React Email |
| PRD, Constraints | le PO n'est pas développeur : tout passe par l'IA ; le code doit rester lisible et testé |
| Profil du PO | ne connaît aucun langage ni framework : la stack doit être celle que les agents connaissent le mieux |

## Decision

**TypeScript + Next.js 16, avec l'App Router**, généré par `create-next-app`.

- La porte **écrans** : des pages rendues côté serveur et des actions serveur, minces,
  qui appellent les fonctions des modules métier.
- La porte **MCP** (s12) et la porte **notification de paiement** (s15) : de simples
  routes HTTP (route handlers) de la même application, qui appellent les mêmes fonctions.
- Un seul processus Node, emballé dans un conteneur (sortie `standalone`) : portable
  d'un hébergeur à l'autre (voir ADR 009).

## Considered options

- **Next.js (App Router)** — retenu : écrans et serveur dans une seule application, donc
  un seul déploiement ; framework React le plus répandu, que les agents connaissent le
  mieux ; React Email possible (ADR 004).
- **SvelteKit** — écarté parce que, s'il est aussi un monolithe en TypeScript, il est
  moins connu des agents, et React Email n'y est pas utilisable.
- **Front React + API séparée (Express, Fastify, NestJS)** — écarté par `choix.md` :
  deux déploiements et deux endroits à modifier par story.
- **Remix / React Router 7 en mode framework** — écarté parce qu'il est moins répandu que
  Next.js pour un gain qui ne sert aucune story du périmètre.

## Consequences

Plus simple :
- une story va de l'écran aux données dans un seul dépôt et un seul déploiement ;
- documentation abondante, agents très entraînés sur cette stack.

Plus difficile :
- Next.js évolue vite et change ses conventions d'une version majeure à l'autre : un agent
  peut écrire du code d'une version précédente. La version installée fait foi, et la
  revue vérifie les API utilisées.
- la frontière client/serveur de React : une donnée sensible (prix d'achat, marge) ne doit
  jamais être passée à un composant exécuté dans le navigateur si elle n'y est pas utile.

À surveiller :
- les pages et les actions serveur restent minces : aucune règle métier dans `src/app/`
  (voir ADR 008).
