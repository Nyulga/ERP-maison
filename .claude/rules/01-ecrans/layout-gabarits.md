---
paths:
  - "**/src/app/**"
  - "**/src/components/coque/**"
  - "**/src/components/gabarits/**"
---
# Layout et gabarits — même place pour les mêmes choses, d'une page à l'autre (DS-04, DS-05)

Le layout et les six gabarits sont décrits et validés dans `docs/design-system.md`
(« Layout and page templates ») ; cette règle impose de s'en servir.

- **Toute page connectée vit sous `src/app/(app)/`** : son `layout.tsx` vérifie la session et
  pose la coque (`src/components/coque/` : menu latéral, barre du haut, fil d'Ariane, zone
  principale et son `<main>`). Une page ne refait ni menu, ni barre, ni `<main>`, ni marges de
  page. **Seule la connexion vit sous `src/app/(public)/`**, sans coque.
- **Une page reprend le gabarit de son type** :

  | Type de page | Gabarit | Où |
  |---|---|---|
  | Liste (clients, chantiers, devis…) | `GabaritListe` + `CarteListe` | `src/components/gabarits/gabarit-liste.tsx` |
  | Détail (fiche client, fiche chantier) | `GabaritDetail` + `SectionDetail` | `gabarit-detail.tsx` |
  | Formulaire (nouveau, modifier) | `GabaritFormulaire` | `gabarit-formulaire.tsx` |
  | Éditeur de devis, Tableau de bord | décrits dans `docs/design-system.md`, codés par leur story (s06, accueil) | — |
  | Public (connexion) | carte centrée de `src/app/(public)/layout.tsx` | — |

- **Un formulaire dont l'état vit dans le navigateur** (`useActionState` : erreurs, envoi en
  cours) pose `GabaritFormulaire` dans son composant client, `formulaire-<objet>.tsx` du
  dossier de la page ; la page serveur garde la session et la lecture, et ne rend que ce
  composant (`src/app/(app)/clients/formulaire-client.tsx`).
- **Les emplacements ne bougent pas** : titre `h1` à gauche ; action principale à droite de
  l'en-tête (en bas à gauche dans un formulaire) ; recherche en haut à gauche de la carte,
  compteur à droite ; pagination en bas à droite ; états vide, chargement et erreur **dans la
  carte, à la place du contenu**. La barre du haut ne porte jamais l'action de la page.
- **Un écart de structure se corrige dans le gabarit, jamais dans la page** : toutes les pages
  du même type en profitent.
- **Une page qui n'entre dans aucun gabarit est un écart** : le noter dans « Design system
  gaps » de la story et demander avant de créer un gabarit.
- **Chaque gabarit et la coque tiennent sur téléphone** (390 px de large) comme au bureau
  (1440 px) : une page n'ajoute pas son propre responsive pour compenser un gabarit.

## Comment vérifier

- Aucune page n'importe la coque — aucune ligne :
  `grep -rlE 'components/coque' src/app --include='*.tsx' | grep -v 'src/app/(app)/layout.tsx'`
- Aucune page connectée ne pose son `<main>` (la coque le pose) — aucune ligne :
  `grep -rln '<main' 'src/app/(app)' --include='page.tsx'`
- Chaque page connectée suit un gabarit, posé par la page ou par le formulaire client de son
  dossier — aucune ligne. Deux exceptions écrites, retirées par la commande : l'accueil
  (`src/app/(app)/page.tsx`, gabarit Tableau de bord codé par sa story) et la route
  attrape-tout `src/app/(app)/[...introuvable]/page.tsx`, qui ne rend rien : elle appelle
  `notFound()`, et `src/app/(app)/not-found.tsx` répond dans la coque (chore crud-corrections) :
  `grep -rLE 'Gabarit(Liste|Detail|Formulaire)|from "\.\./formulaire-[a-z-]+"' 'src/app/(app)' --include='page.tsx' | grep -vE '^src/app/\(app\)/(\[\.\.\.introuvable\]/)?page\.tsx$'`
- Chaque formulaire client d'une page connectée pose le gabarit Formulaire — aucune ligne :
  `grep -rL 'GabaritFormulaire' 'src/app/(app)' --include='formulaire-*.tsx'`
- À l'écran : deux pages du même type, côte à côte, ont titre, action, recherche et pagination
  aux mêmes places, à 1440 px et à 390 px.

Candidats à un contrôle automatique (règle dependency-cruiser « une page n'importe pas
`src/components/coque/` ») : les deux premières commandes.

Anchor: src/app/(app)/layout.tsx, src/components/gabarits/gabarit-liste.tsx
