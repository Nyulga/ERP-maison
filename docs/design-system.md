# Design System — ERP Audiovisuel

## Direction
Direction C « Couleur franche », palette **bleu électrique et ambre**, choisie par le PO le
2026-12-12 parmi trois directions (tour 2, après rejet d'une première direction jugée trop
administrative), puis itérée à sa demande (« plusieurs couleurs »). Un SaaS premium moderne :
grandes surfaces bleu nuit, accent ambre, coins très arrondis, verre dépoli ponctuel,
micro-interactions sans effet en boucle. Références et ce qui en est gardé : `docs/design/references.md`.
Showcases: docs/design/ — references, regenerated when this file changes; never the source.
(`design-system.html` : jetons ; `blocs.html` : blocs et leurs états ; `app.html` : 5 écrans
cliquables ; `directions/` : les trois directions du tour 2.)

## Technos de style
Choisies par le PO le 2026-12-12 (leçon DS-03).

| Sujet | Choix | Rôle |
|---|---|---|
| Écriture du style | Tailwind CSS | utilitaires branchés sur les jetons CSS, jamais de valeur en dur |
| Bibliothèque de composants | shadcn/ui | composants de base copiés dans le projet et thémés par les jetons |
| Icônes | Lucide (`lucide-react`) | un seul jeu, trait fin et arrondi, celui de shadcn/ui |
| Thème clair / sombre | next-themes | classe du thème sur `<html>`, choix mémorisé, réglage de l'ordinateur suivi, sans flash |
| Police | Plus Jakarta Sans, chargée par `next/font` | aucune dépendance ajoutée |

## Tokens
- Colors (light / dark): jetons du projet en français, valeurs reprises telles quelles de la
  vitrine validée. Surfaces et texte (`--fond`, `--surface`, `--surface-2/3`, `--trait`,
  `--texte`, `--texte-2`) ; marque bleu électrique (`--marque*`) ; menu et bandeau bleu nuit
  (`--menu`, `--bandeau-1/2`, `--sur-sombre*`) ; accent **ambre** (`--ambre`, `--sur-ambre`, `--ambre-texte` pour un texte ambre sur fond clair,
  nommé `--lime` dans les maquettes) ; action (`--primaire`, `--focus` : bleu en clair, ambre en
  sombre) ; badges des devis et chantiers (`--b-*`) ; signaux (`--danger*`, `--alerte*`,
  `--info*`, `--succes*`) ; avatars (`--avatar-*`). Les noms shadcn/ui (`--background`,
  `--primary`, `--sidebar*`, `--chart-1…5`…) pointent vers ces jetons et suivent donc le thème.
- Typography: Plus Jakarta Sans (variable 200–800), chargée par `next/font/google` dans
  `src/app/layout.tsx`, exposée en `--font-plus-jakarta` et lue par `--police`. Hiérarchie :
  `docs/design/design-system.html`, nommée en tailles `--text-*` (`src/app/globals.css`,
  utilitaires `text-<nom>`) : `micro` 10, `petit` 12, `mini` 12,5, `note` 13, `detail` 13,5,
  `tableau` 14, `corps` 14,5 (texte courant), `fort` 15, `intertitre` 16,5, `pastille` 18
  (pourcentage de la carte de marge), `chiffre` 22,
  `total` 24, `verre` 25, `titre` 30 (titre de page), `marge` 32, `bandeau` 38, `indicateur` 40
  (px). Le texte courant de la page (`body`, `globals.css`) lit `var(--text-corps)`. Aucune
  taille en dur (`text-[13px]`), ni l'échelle par défaut de Tailwind (`text-sm`, `text-lg`…) :
  une taille qui manque est un écart. Une hauteur de ligne fixe s'écrit à part (`leading-5`
  avec `text-tableau` là où `text-sm` donnait 14 / 20 px). Chaque nom
  est aussi déclaré dans `TAILLES_DE_TEXTE` de `src/lib/classes.ts` (sinon `cn()` le prend pour
  une couleur).
- Spacing / radius: `--radius: 14px` (cartes ≈ 20 px, bandeau ≈ 25 px par l'échelle shadcn ;
  boutons et champs en pastille) ; espacements sur l'échelle de 4 px de Tailwind. Ombres
  `--ombre-1/2`, courbes `--sortie` et `--ressort`.
Defined in: `src/app/jetons.css` (séparé de `src/app/globals.css` : limite de 250 lignes par
fichier) ; thème sombre = classe `.dark` sur `<html>`.

## Available components
Composants de base (shadcn/ui `new-york`, copiés et habillés dans `src/components/ui/`) :

| Component | Source (installed here / already in the code) | Usage |
|---|---|---|
| Button | installé, habillé | pastille ; variantes `default`, `secondary`, `outline`, `ghost` (discret), `link`, `destructive` (bordé, jamais plein), `ambre`, `verre` (sur bleu nuit) ; `enCours` + `libelleEnCours` (rien ne tourne ; `default` et `secondary` se vident pendant l'action — fond de carte, couleur au contour — comme le badge « En cours » : vidé = ça se passe, plein = prêt) |
| Badge | installé, habillé | point + mot ; `brouillon`, `envoye`, `accepte`, `refuse`, `paye` (plein d'ambre), `avenir`, `encours` (bordé d'ambre), `termine`, `modifiee`, `sansPrix` |
| Alert | installé, habillé | `destructive` (problème, `role="alert"`), `attention`, `info`, `succes` ; `taille` `normale` / `compacte` |
| Card | installé, habillé | rayon ≈ 20 px, `shadow-carte` ; `survol` soulève la carte |
| Input, Label | installés, habillés | champs du formulaire ; `aria-invalid` en rouge |
| Table, Pagination | installés, habillés | listes ; pagination en français (« Pages de la liste ») ; `Table` garde au moins 576 px et défile de côté s'il ne tient pas ; variante `enFichesSurTelephone` : sous 768 px, chaque ligne devient une fiche (cellules l'une sous l'autre, en-têtes gardés pour les seuls lecteurs d'écran, rôles ARIA de tableau explicites), sans défilement de côté — toute liste la prend ; un tableau de travail (lignes de devis) ne la prend pas |
| Skeleton | installé, **immobile** | chargement qui garde la forme du bloc |
| Avatar | installé, habillé | initiales ; `couleur` parmi les `avatar-*` |
| ToggleGroup, Toggle | installés, habillés | filtres en pastille |
| Progress, Breadcrumb, Separator | installés, habillés | jauges, fil d'Ariane, séparateurs |
| Sheet | installé, habillé | tiroir (Dialog de radix-ui) : le menu sur téléphone ; voile bleu nuit, « Fermer » ; glissement unique |
| FournisseurTheme, BasculeTheme | `src/components/theme/` | next-themes ; bouton « Mode sombre » / « Mode clair » (les deux libellés rendus, le CSS montre le bon), réduit à son icône sur téléphone (libellé gardé pour les lecteurs d'écran) ; script anti-flash en bloc de données quand le navigateur rend seul la page (404), sans avertissement React |

Blocs du produit (`src/components/blocs/`) : chacun reçoit ses données déjà prêtes à afficher
(montants formatés, booléens de décision), ne calcule rien, et prend une prop `etat`.

| Bloc | États | Story |
|---|---|---|
| FormulaireConnexion | vide, en cours, erreur ; erreurs de saisie sous leur champ ; en-tête de l'entreprise seulement quand elle est fournie (l'écran public ne la lit pas encore) | s01 |
| ChampsClient (champs de la fiche client, posés dans `GabaritFormulaire`) | vide, rempli, envoi en cours, erreurs par champ | s02 |
| ListeClients (recherche + tableau + pagination, posés dans `CarteListe`) | `rempli`, `vide`, `sansResultat`, `chargement`, `erreur` (« Réessayer » : un lien, ou la relance `retry` d'un `error.tsx`) ; compteur seulement quand le total est connu (toujours, pour la liste des clients, depuis s22) ; colonnes « Chantiers » et « Devis en cours » par `avecChiffres` (faux tant que ni chantiers ni devis n'existent) ; un nom très long passe à la ligne ; sous 768 px, en fiches (avatar et nom, puis e-mail, téléphone, ville en texte secondaire alignés sur le nom, compteurs derrière leur intitulé), la fiche entière mène au client, esquisse de chargement en fiches aussi (s23-fix-liste-telephone) | s02 |
| LignesDevis | `rempli`, `vide`, `chargement`, `erreur` | s06 |
| TotauxEtMarge | `rempli`, `vide`, `chargement` ; marge négative = `marge.negative` | s06 |
| CarteIndicateur | `rempli`, `chargement`, `sansDonnee` ; variante `vedette` | accueil |
| FriseChantiers | `rempli`, `vide` | s03 |
| BadgeEtatDevis, BadgeStatutChantier | libellés français des états | s03, s08 |

Pièces de formulaire communes : `ChampFormulaire` (un champ) et `AlerteFormulaire` (l'erreur
générale, alerte compacte ; rien sans message) dans `champ-formulaire.tsx` ; `AnnulerFormulaire`
(lien, bouton inactif pendant l'envoi) dans `gabarit-formulaire.tsx`. La loupe de
`RechercheListe` est le bouton « Rechercher » (souris, doigt), Entrée marche toujours.
`PaginationListe` ne pose que les pages ; le résumé et la place du pied viennent de
`CarteListe`. Jusqu'à 7 pages, toutes sont numérotées ; au-delà, la première, la dernière, la
courante et ses voisines, une ellipse (`PaginationEllipsis`) à la place de chaque écart — un
écart d'une seule page montre son numéro (s22). Le compteur dit « 1 client » / « N clients » et
le pied « Clients A à B sur N », B étant la dernière ligne réellement affichée. Les initiales d'un nom (monogramme, avatar) : `initialesDe`, `src/lib/initiales.ts`.


## Layout and page templates
Relevés sur `docs/design/app.html` (formulaire et connexion : `docs/design/blocs.html`, absents
d'app.html). Bureau, 1440 px de référence. **Validés par le PO le 2026-12-12 (leçon DS-04).**

- Layout (`src/app/(app)/layout.tsx`, groupe de routes : aucune URL ne change) :
  - **Menu latéral** fixe à gauche, 264 px, plein bleu nuit (`bg-sidebar`) : en haut le nom de
    l'entreprise connectée avec son monogramme ; puis Tableau de bord, Clients, Chantiers, Devis ;
    un séparateur ; Ouvrages types, Catalogue, Stock, Équipe et réglages ; en bas le **menu
    utilisateur** (initiales, nom, rôle, se déconnecter). Page courante : pastille ambre.
  - **Barre du haut** de la zone principale, 68 px : fil d'Ariane à gauche, bouton « Mode
    sombre / Mode clair » à droite. Elle ne porte jamais l'action principale de la page.
  - **Zone principale** : la barre du haut et le contenu partagent un même conteneur centré,
    **1920 px au plus** (la barre s'aligne sur les bords des cartes ; 1104 px auparavant —
    élargi par le PO le 2026-12-12 : trop de vide sur grand écran, sans plafond trop étiré
    sur très grand écran), marges de 36 px ;
    blocs espacés de
    20 px.
  - **Sous 1024 px** (tablette, téléphone) : le menu latéral disparaît ; un bouton « Menu »
    (icône, `data-testid="menu-ouvrir"`) à gauche de la barre du haut l'ouvre en **tiroir**
    depuis la gauche (`Sheet`), même contenu, même bleu nuit ; il se ferme à Échap, au voile, en
    touchant un lien du menu (même celui de la page où l'on est) ou en changeant de page. Marges
    de 24 px, puis 16 px sur téléphone ; barre du haut de 64 px ; sous 640 px, la bascule du
    thème n'est plus qu'une icône, pour que le fil d'Ariane tienne sur une ligne.
  - **Page introuvable** (`src/app/(app)/not-found.tsx`) : une fiche absente (`notFound()`) et
    toute adresse inconnue (`src/app/(app)/[...introuvable]/page.tsx`) s'affichent dans la coque,
    en français : en-tête du gabarit Liste (« Page introuvable »), puis une carte avec l'état vide
    et « Retour au tableau de bord ». Le fil d'Ariane dit alors « Page introuvable »
    (`data-page-introuvable`, lu par le CSS du fil sur le groupe `coque`).
  - **Public** (`src/app/(public)/layout.tsx`) : sans menu ni barre ; la connexion seule.
- Templates (une story part toujours de l'un d'eux) :
  - **Liste** (clients, chantiers, devis) → en-tête : titre `h1` à gauche, **action principale à
    droite** (« Nouveau client ») ; sous l'en-tête, à gauche, les filtres en pastille s'il y en a ;
    puis **une carte** qui contient, dans l'ordre : recherche en haut à gauche et compteur
    (« 47 clients ») en haut à droite, le tableau, puis en bas « Clients 1 à 20 sur 47 » à gauche
    et la **pagination à droite**. Vide, sans résultat, chargement, erreur : **dans la carte, à
    la place du tableau** (bloc `ListeClients`), l'en-tête reste ; la recherche reste en sans
    résultat, chargement et erreur, mais elle est masquée quand il n'y a encore aucun client
    (rien à chercher, l'état vide propose d'en créer un) ; chargement et
    erreur viennent du `loading.tsx` et du `error.tsx` de la liste, rangés avec sa page dans un
    groupe `(liste)` pour ne pas valoir aussi pour la création ou la modification. Après un
    enregistrement, un message de réussite (`Alert` `succes`) s'affiche sous l'en-tête
    (emplacement `alerte` de `GabaritListe`), une seule fois. Une vue en plus (frise des
    chantiers) se place entre les filtres et la carte du tableau.
  - **Détail** (fiche client, fiche chantier) → lien « ← Tous les clients » en haut à gauche ;
    **carte d'identité** : monogramme, titre `h1`, méta (dates, coordonnées) à gauche, **actions
    à droite** (secondaires d'abord, la principale tout à droite) ; une rangée de chiffres clés
    (cartes d'indicateur) ; puis des **sections titrées** (« Chantiers », « Devis »), chacune une
    grille de cartes ou un tableau dans une carte, avec son propre état vide.
  - **Formulaire** (nouveau ou modifier un client, un chantier) → une carte de **880 px au
    plus, alignée à gauche** (PO, 2026-12-12 : des champs étirés se lisent mal) : titre à gauche,
    « * obligatoire » à droite ; champs sur deux colonnes (pleine largeur pour les longs) ;
    **actions en bas à gauche** : la principale (« Enregistrer le client ») puis « Annuler » ;
    erreur générale en alerte au-dessus des champs, erreur de champ sous le champ. L'état de
    l'envoi vivant dans le navigateur, c'est le composant client du formulaire
    (`formulaire-<objet>.tsx`, dossier de la page) qui pose ce gabarit.
  - **Éditeur de devis** → carte d'en-tête : numéro, état, indice en badges, titre `h1`, méta
    (client, chantier, adresse, établi par) ; **actions à droite** (« Aperçu du PDF », puis
    « Envoyer au client » tout à droite) ; une alerte sous l'en-tête s'il y a un problème ; la
    carte « Matériel » (lignes, puis ajouts en bas à gauche) ; en bas trois colonnes : main
    d'œuvre, totaux, **marge à droite** ; la note « Prix figés » tout en bas.
  - **Tableau de bord** → bandeau bleu nuit : salutation et date, deux actions dessous, deux
    chiffres en verre à droite ; une rangée de trois indicateurs ; puis des grilles deux tiers /
    un tiers (graphique + « À traiter », devis récents + chantiers à venir).
  - **Public** (connexion) → une carte centrée : monogramme et nom de l'entreprise, titre,
    champs, bouton principal pleine largeur ; l'erreur en alerte au-dessus des champs. La
    page pose son `<main>` à la largeur de la carte (`max-w-sm`).
Dans le code : la coque dans `src/components/coque/` (menu latéral, navigation, fil d'Ariane,
menu utilisateur), branchée par `src/app/(app)/layout.tsx` ; les gabarits Liste (`GabaritListe`,
`CarteListe`), Détail (`GabaritDetail`, `SectionDetail`) et Formulaire (`GabaritFormulaire`) dans
`src/components/gabarits/`. L'éditeur de devis et le tableau de bord restent décrits ici et
seront codés par leur story (s06, accueil). Coque et gabarits rendus dans l'application et
validés par le PO le 2026-12-12 (deux listes de vérification, même structure). Premiers écrans
réels dessus : le CRUD des clients (Liste, Formulaire) et la connexion (Public), chore
`crud-design-system`, rendus vérifiés le 2026-12-12 à 390 et 1440 px, clair et sombre.
A story's screen starts from one of these; a screen that fits none is a design system gap.

## Themes and form factors
Clair et sombre, tous deux complets. Bureau d'abord (navigateur d'ordinateur, voir `PRODUCT.md`),
**et téléphone** : on se connecte et on consulte depuis un mobile (décision du PO, 2026-12-12 ;
l'application mobile installée reste hors périmètre, `docs/prd.md`). Chaque écran se vérifie
à 1440 px et à 390 px de large. Sur téléphone : menu en tiroir, en-têtes empilés (titre puis
action, titre à 24 px), formulaires sur une colonne, chiffres clés les uns sous les autres,
pagination sous son texte ; **les listes passent en fiches empilées sous 768 px, sans défilement
de côté** (variante `enFichesSurTelephone` du `Table` ; PO, 2026-12-12, issue #16 : sur téléphone,
une liste se lit de haut en bas). Seul un tableau de travail sans variante (lignes de devis) garde
ses 576 px au moins et défile de côté dans sa carte.
Rendu vérifié le 2026-12-12 (Chromium, 390 et 1440 px, clair et sombre, aucun débordement de
page). La vitrine `app.html` reste dessinée pour le bureau : la référence téléphone est le code
(coque et gabarits).

## UI patterns
- Forms: gabarit Formulaire ; chaque champ par `ChampFormulaire` (label relié, `*` des
  obligatoires, erreur sous le champ reliée par `aria-describedby`) ; erreur générale en
  `Alert` au-dessus des champs ; bouton principal avec `enCours` pendant l'envoi.
- States (empty / loading / error / success): chaque bloc de données prend une prop `etat` ;
  vide, sans résultat et erreur par les états de `etats-de-bloc.tsx`, **à la place du contenu,
  dans la carte** ; chargement par `Skeleton` immobile qui garde la forme du bloc.
- Feedback (toast, inline): en ligne seulement (`Alert` `succes`, `info`, `attention`,
  `destructive`) ; aucun toast installé — en ajouter un est un écart. Une écriture réussie
  revient à la liste avec « Le client est enregistré. » (témoin d'un cookie de 60 s, effacé par
  le navigateur une fois le message montré : l'adresse reste `/clients`). Après un refus, la
  saisie reste dans ses champs, l'e-mail de la connexion compris (jamais le mot de passe).

## Do / Don't
- ✅ Composer un écran avec les gabarits, les blocs et `src/components/ui/` ; étendre un
  composant par une variante (`cva`), jamais le recopier.
- ✅ « Payé » plein d'ambre, « En cours » bordé d'ambre (texte `--ambre-texte`) ; l'action principale d'une page à droite de son en-tête (en bas à
  gauche dans un formulaire).
- ❌ Aucune couleur, taille de texte ni ombre en dur ; aucune autre librairie d'icônes que Lucide.
- ❌ Aucun bouton `destructive` plein ; aucune page qui refait le menu ou la barre du haut.
- ❌ Aucun effet animé en boucle (`docs/design/references.md`).
