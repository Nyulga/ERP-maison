---
paths:
  - "**/src/app/**"
  - "**/src/components/**"
---
# Implémentation de l'interface — comment on code un écran ici (DS-05)

Complète `design-system.md` (quoi utiliser) et `layout-gabarits.md` (où le placer) ; les
champs de formulaire suivent `formulaires-accessibles.md`, non répétée ici.

- **Un composant de `src/components/ui/` qui existe ne se recrée pas** : un bouton est
  `<Button>`, jamais un `<button>` stylé à la main ; un tableau est `<Table>`. Un composant
  shadcn/ui absent s'ajoute par sa commande (`pnpm dlx shadcn@latest add <nom>`, lancée par le
  PO), puis s'habille avec les jetons — c'est un écart à demander d'abord.
- **Une seule librairie d'icônes : Lucide** (`lucide-react`). Une icône seule porte un
  `aria-label` ; une icône à côté d'un texte est `aria-hidden`.
- **Chaque liste a ses états** vide, sans résultat (s'il y a une recherche), chargement et
  erreur, par la prop `etat` du bloc et les composants de `etats-de-bloc.tsx` ; jamais un
  écran blanc ni un tableau vide sans phrase.
- **Chaque bouton d'action a ses états** en cours (`enCours` et `libelleEnCours` de `Button`)
  et désactivé ; un formulaire en cours d'envoi ne se renvoie pas deux fois.
- **Un champ passe par `ChampFormulaire`** (`src/components/blocs/champ-formulaire.tsx`) :
  label, `*` obligatoire et erreur sous le champ, toujours au même endroit.
- **Un bloc reçoit des données prêtes à afficher** (montants déjà formatés, booléens de
  décision) et ne calcule rien ; le calcul vit dans le module (`montants-et-dates`).
- **Chaque écran se vérifie en mobile (390 px) et en thème sombre**, en plus du bureau
  (1440 px) et du thème clair : rien ne déborde, rien ne disparaît, tout reste lisible.
- **Une story qui ajoute ou change un écran ajoute ses données de démo au seed de démo ;
  son contrôle visuel se fait sur `erp_demo`** (`scripts/seed/seed-demo.ts`, commandes
  dans `AGENTS.local.md`, compte dans `tests/donnees-de-test.md`) : assez de lignes pour
  paginer, et les cas difficiles (noms longs, accents, champs vides).
- **Les `data-testid` et les rôles existants restent** quand on habille un écran : l'E2E s'y
  accroche (`tests/e2e.md`).

## Comment vérifier

- Pas de bouton fait main hors `src/components/ui/` — aucune ligne :
  `grep -rnE '<button\b' src/app src/components --include='*.tsx' | grep -v 'src/components/ui/'`
- Une seule librairie d'icônes — une seule ligne, `from "lucide-react"` :
  `grep -rhoE 'from "[^"]+"' src --include='*.tsx' | grep -iE 'icon|lucide|heroicons|phosphor|tabler' | sort -u`
- Pour chaque liste de la story : les états vide, chargement et erreur s'affichent (bloc rendu
  avec chaque `etat`).
- L'écran ouvert dans Chromium (`UI check`) à 1440 px puis 390 px, en clair puis en sombre.

Anchor: src/components/ui/button.tsx, src/components/blocs/liste-clients.tsx
