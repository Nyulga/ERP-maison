# ADR 015 — Conventions de code : flux, validation, erreurs, journal, cache, routes

- Status: accepted
- Date: 2026-12-11
- Scope: framing (chore rules-par-couche)

## Context

Le cours AG-99 (« L'architecture et ses garde-fous ») demande des règles d'agent rangées
par couche, avec une règle par piste qui concerne le projet. Six pistes n'étaient fixées
par aucun ADR : comment un écran appelle le serveur, où se valide une saisie, comment un
refus remonte, avec quoi on journalise, si l'on met en cache, et comment se nomment les
routes. Sans décision, chaque story les tranche seule, et différemment. Le PO les a
tranchées le 2026-12-11. Les règles qui les appliquent sont rangées dans `.claude/rules/`
par couche et listées dans `.claude/rules/RULES-INDEX.md` ; les règles citées par l'ADR 010
y ont changé de chemin (`principes.md` → `00-general/principes.md`), sans changer de
contenu. L'implémentation de référence de ces conventions sera la story s02 (clients).

## Decision

1. **Flux client-serveur par les actions serveur.** Lecture : la page serveur appelle
   l'`index.ts` d'un module. Écriture : formulaire → action serveur → service. Des routes
   HTTP (`route.ts`) seulement pour le MCP (`src/app/api/mcp/`, s12) et la notification de
   paiement (`src/app/api/paiement/`, s15).
2. **Résultat typé plutôt qu'exceptions métier.** Un service renvoie
   `{ ok: true, valeur } | { ok: false, erreur: { code, message, champs? } }` ; une
   exception ne sert qu'à l'imprévu (base injoignable). L'action serveur traduit `erreur`
   en messages par champ.
3. **Journal maison** : `src/core/journal.ts`, JSON sur la console (niveau, message,
   contexte), aucune dépendance, jamais de secret, de jeton, de mot de passe ni de donnée
   client. Écrit par la première story qui en a besoin.
4. **Aucun cache** : rendu dynamique, pas de `"use cache"` ; toute donnée affichée est
   relue en base.
5. **Validation dans le module** : schéma Zod dans `<domaine>.validation.ts`, appelé par
   le service, si bien que les écrans et le MCP partagent la même validation.
6. **Routes en français, au pluriel** : `/clients`, `/clients/[id]`, `/chantiers`,
   `/devis/[id]`, `/catalogue`, `/equipe`, `/reglages` ; routes techniques sous `/api/`.

## Considered options

- Flux : **une API REST pour tout** (écrans compris) — rejeté : une couche HTTP de plus à
  écrire, typer et protéger pour un seul client, nos propres écrans ; les actions serveur
  appellent le service directement. REST reste là où un tiers appelle (MCP, paiement).
- Erreurs : **exceptions métier** (`class RefusMetier extends Error`) — rejeté : un refus
  attendu devient invisible dans la signature, un `catch` oublié le transforme en page
  d'erreur ; le résultat typé force l'appelant à traiter le refus.
- Journal : **pino** — rejeté : une dépendance pour quelques lignes (ADR 010, sobriété) ;
  un JSON sur la console suffit à l'hébergeur (ADR 009) et le filtrage des données
  sensibles reste sous notre contrôle.
- Cache : **le cache par défaut de Next.js** (`"use cache"`, revalidation) — rejeté : des
  devis, des stocks et des droits périmés à l'écran coûtent plus cher que la requête
  économisée pour quelques utilisateurs par entreprise ; à réexaminer sur mesure.
- Validation : **dans l'action serveur** — rejeté : le MCP (s12) n'y passe pas et
  devrait dupliquer le schéma ; dans le service, une seule validation sert les deux portes.
- Routes : **en anglais** (`/customers`, `/quotes`) — rejeté : l'interface et le
  vocabulaire métier sont en français, l'URL fait partie de l'interface.

## Consequences

- Plus simple : une seule forme de flux et d'erreur à relire ; l'écran et le MCP
  partagent le service et sa validation.
- Plus dur : chaque appelant traite `ok: false` ; sans cache, une page lente se corrige
  par la requête, pas par un cache.
- À surveiller : une route HTTP hors `api/mcp` et `api/paiement`, un `"use cache"`, un
  `throw` pour un refus métier, un `console.*` qui contourne le journal — relus par le
  `reviewer`. Une nouvelle piste décidée plus tard (layouts, gabarits : DS-04) fera un
  nouvel ADR.
