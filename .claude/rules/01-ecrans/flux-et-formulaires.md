---
paths:
  - "**/src/app/**"
---
# Flux et formulaires — comment un écran lit, écrit et nomme ses routes (ADR 015)

- **Lire** : la page serveur appelle une fonction de `src/modules/<domaine>/index.ts` et
  affiche le résultat ; aucun appel HTTP vers notre propre serveur.
- **Écrire** : formulaire → action serveur (`"use server"`) → service du module. L'action
  transforme un résultat `{ ok: false, erreur }` en message par champ (`erreur.champs`),
  sans revalider elle-même la saisie.
- **Routes HTTP** (`route.ts`) seulement sous `src/app/api/mcp/` (s12) et
  `src/app/api/paiement/` (s15, notification de paiement). Nulle part ailleurs.
- **Aucun cache** : rendu dynamique, jamais de `"use cache"` ; une donnée affichée est
  toujours relue en base.
- **Routes en français, au pluriel** : `/clients`, `/clients/[id]`, `/chantiers`,
  `/devis/[id]`, `/catalogue`, `/equipe`, `/reglages` ; les routes techniques sous `/api/`.

Anchor: src/app/(app)/clients/(liste)/page.tsx, src/app/(app)/clients/actions.ts
