---
validated: yes
track: chore
---
# Plan — Chore crud-corrections

Branch: `chore/crud-corrections`

## Goal
Corriger les défauts de l'audit indépendant du CRUD de référence (2026-12-12, captures et
`rapport.json` dans `.ztp/evidence/audit-crud/` du dossier principal) : les 4 majeurs et les
mineurs retenus par le PO, chacun corrigé dans le système (jeton, bloc, gabarit, coque, rule).

## Done when
- **Page introuvable** : `/clients/<id inexistant>` et toute adresse inconnue sous `(app)`
  affichent une page en français, dans la coque et le thème (clair et sombre), avec un lien de
  retour ; plus d'erreur console « script tag » ; le fil d'Ariane ne dit plus « Modifier le
  client » pour une fiche inexistante.
- **États de la liste** : `/clients` a un état chargement (bloc `ListeClients`, état
  `chargement`, via `loading.tsx`) et un état erreur (état `erreur`, via `error.tsx`, avec
  « Réessayer ») — chacun ouvert à l'écran (l'erreur provoquée par une page d'essai jetable ou un
  moyen équivalent, jamais en cassant une base).
- **Carte de liste** : `ListeClients` est posé dans `CarteListe` (barre d'outils, compteur et
  pied viennent du gabarit) ; plus aucune copie de leurs classes dans `liste-clients.tsx` ni
  `pagination-liste.tsx`.
- **Connexion** : après un refus, l'e-mail saisi reste dans son champ.
- **Tailles** : plus aucun `text-xs` / `text-sm` / `text-base` / `text-lg` (échelle Tailwind par
  défaut) dans `src/app` et `src/components` — l'échelle `--text-*` du projet à la place, sans
  changement visible ; la commande « couleur ou taille en dur » de
  `.claude/rules/01-ecrans/design-system.md` les attrape désormais (testée, 0 ligne) ; la taille
  du texte courant de `globals.css` lit `var(--text-corps)`.
- **Mineurs** : un message de réussite (`Alert` succès) après « Enregistrer le client », sur la
  liste ; le tiroir du menu se ferme aussi en touchant la page où l'on est ; le fil d'Ariane ne se
  serre plus à 390 px (bascule du thème réduite à son icône sur téléphone, libellé accessible
  gardé) ; `initialesDe` quitte `src/components/coque/` pour `src/lib/`.
- **Comportement inchangé** : `git diff dev -- src/modules e2e drizzle` vide ; tous les
  `data-testid` gardés ; E2E vert (3 specs).

## Files
- `src/app/(app)/**` (dont `not-found.tsx`, `clients/loading.tsx`, `clients/error.tsx`,
  `clients/page.tsx`, `clients/liste.ts`, `clients/actions.ts`)
- `src/app/(public)/connexion/**`, `src/app/globals.css`, `src/app/jetons.css`
- `src/components/blocs/**`, `src/components/gabarits/**`, `src/components/coque/**`,
  `src/components/ui/**`, `src/components/theme/**`, `src/lib/**`
- `.claude/rules/01-ecrans/design-system.md` (commande de vérification), `docs/design-system.md`,
  `docs/plans/crud-corrections.md`
- Hors liste, à ne pas toucher : `.claude/rules/01-ecrans/implementation-ui.md` et
  `.claude/rules/tests/donnees-de-test.md` (modifiés par le chore `base-demo` en cours).

## Escalation check
- Code produit qui change de comportement : non — présentation et messages ; actions serveur,
  services, validations et routes métier inchangés. Garder l'e-mail et afficher un message de
  réussite restent de l'affichage (l'action renvoie la saisie, la redirection porte un indicateur).
- Migration, autorisation, contrat d'API, règle métier : non. Dépendance : non (un composant
  shadcn manquant est un écart à demander au PO).

## Verification
Une fois chacun : `pnpm verifier`, `pnpm typecheck` ; les commandes « Comment vérifier » des trois
rules d'interface ; `pnpm build` (nouveaux fichiers spéciaux `not-found` / `loading` / `error`) ;
`Sandbox reset` puis `pnpm test:e2e` (3 specs ; `DATABASE_URL` sur `erp_e2e`, port libre autre que
3092) ; contrôle visuel dans Chromium à 1440 et 390 px, clair et sombre, de chaque point corrigé,
captures dans `.ztp/evidence/crud-corrections/`. Pas de `pnpm test` : aucun module touché.

## Tasks (ordered)
1. [x] Page introuvable dans la coque, en français.
2. [x] `ListeClients` dans `CarteListe` ; états chargement et erreur de `/clients`.
3. [x] E-mail gardé après refus de connexion ; message de réussite après enregistrement.
4. [x] Tailles : échelle du projet partout, `globals.css`, commande de la rule élargie.
   `text-lg` (18 px) de `marge-devis.tsx` : jeton `--text-pastille` ajouté (accord du PO).
5. [x] Coque : tiroir, fil d'Ariane à 390 px ; `initialesDe` dans `src/lib/`.
6. [x] Doc, vérifications, captures.
