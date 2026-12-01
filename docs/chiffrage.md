# Chiffrage — ERP maison

Source : `docs/stories.md` (16 stories, révision du 2026-12-01) et `docs/prd.md`
(révision 3, 10 features). Tous les montants sont **HT**.

**On chiffre story par story, jamais le backlog d'un bloc.** Une story a une note, la note
donne ses deux valeurs dans la grille, et le total n'est que leur somme : c'est ce qui rend
un écart discutable ligne à ligne plutôt qu'en vrac.

Deux colonnes, en **jours-homme** :

- **Sans IA** — un développeur solo expérimenté qui ferait la même story à la main, sans
  agent. C'est la colonne que le client peut comparer au marché, donc **c'est elle qui
  fait le prix**.
- **Avec IA** — mon temps réel, agents et Zero to Prod compris : décider, briefer, relire,
  corriger, livrer. C'est la colonne qui **fait la marge**. Elle est **publique** : ce
  dépôt est ouvert, donc ce fichier est lisible par n'importe qui, client compris.

Base de prix de la colonne sans IA : **450 € / jour**, le tarif d'un dev solo sur ce type
de projet.

**La colonne avec IA est une estimation, pas une mesure.** Aucune story n'est encore
livrée sur ce projet : je n'ai aucun historique à opposer à ces chiffres. Le lot 1 sert à
les recalibrer (dernière section).

## Grille

La note vient de l'échelle du PRD, pas du prix. **Le 5 est interdit** : une story notée 5
n'est pas chiffrée, elle est découpée avant d'arriver ici.

| Note | Sans IA | Pourquoi | Avec IA | Pourquoi |
|---|---|---|---|---|
| 1 — CRUD trivial | 0,5 j | Le modèle existe, l'écran se dérive du design system, rien à décider. Une demi-journée est le plancher : même un CRUD passe par ses tests, sa revue et son ship. | 0,25 j | L'agent écrit le CRUD et ses tests d'un trait. Ce qui reste est ma relecture et le ship. |
| 2 — formulaire, persistance, liste | 1 j | Un formulaire, ses validations, une liste, une recherche, un test par critère. | 0,5 j | Forme connue et répétitive — exactement ce qu'un agent produit le mieux. Ma demi-journée part dans les cas négatifs. |
| 3 — logique métier, plusieurs états | 2 j | Plusieurs états, des transitions à refuser **côté serveur**, un calcul à figer et à prouver par les tests plutôt qu'à affirmer. | 0,75 j | Les tests d'acceptation partent avant le code. Ce qui reste à ma charge est de **décider** la règle, pas de la taper. |
| 4 — intégrations, paiement, rôles | 4 j | Un service externe à configurer hors du dépôt, ses échecs à traiter, sa sécurité à démontrer — signature, idempotence, révocation — et une trace à produire. | 1,5 j | L'agent écrit le code et les tests. Mais ouvrir un compte chez un prestataire, poser des clés hors du dépôt, déclencher une vraie notification et lire ses logs ne s'accélère pas : ce sont ces 1,5 j. |

Le rapport n'est donc pas constant : **2 × sur les notes 1 et 2, 2,7 × sur les notes 3 et
4**. Un petit travail garde un plancher de cycle — plan, revue, ship — que l'IA ne
compresse pas.

**Une réserve, sur la note 4 sans IA.** 4 jours pour un dev solo qui intègre un
prestataire de paiement avec notification signée, idempotence et trace — ou un serveur MCP
avec jeton révocable — me paraît court ; j'aurais mis 6. Je garde ta valeur, c'est la
grille de la maison et c'est elle qui fixe le prix, mais la conséquence est à connaître :
**sept des seize stories sont notées 4**, donc si cette valeur est basse, c'est la colonne
qui fait le prix qui est basse, et le forfait avec elle.

## Stories

| Story | Note | Sans IA (j) | Avec IA (j) |
|---|---|---|---|
| **Fondation** — architecture, setup, CI, design system | — | 6 | 2,5 |
| s01-connexion-equipe | 4 | 4 | 1,5 |
| s02-gerer-clients | 2 | 1 | 0,5 |
| s03-gerer-chantiers | 2 | 1 | 0,5 |
| s04-catalogue-produits | 2 | 1 | 0,5 |
| s05-ouvrages-types | 3 | 2 | 0,75 |
| s06-devis-depuis-ouvrage | 3 | 2 | 0,75 |
| s07-devis-pdf-mail | 4 | 4 | 1,5 |
| s08-devis-statuts | 3 | 2 | 0,75 |
| s09-stock-et-mouvements | 3 | 2 | 0,75 |
| s10-devis-confronte-stock | 3 | 2 | 0,75 |
| s11-import-tarifs | 3 | 2 | 0,75 |
| s12-mcp-lecture-domaine | 4 | 4 | 1,5 |
| s13-mcp-ecriture-devis | 4 | 4 | 1,5 |
| s14-lien-paiement-envoye | 4 | 4 | 1,5 |
| s15-paiement-encaisse | 4 | 4 | 1,5 |
| s16-administration-equipe | 4 | 4 | 1,5 |
| **Sous-total stories** | | **43** | **16,5** |
| **TOTAL avec Fondation** | | **49** | **19** |

Aucun chiffre hors grille : chaque ligne de story est la valeur de sa note, sans
ajustement et sans fourchette.

**La ligne Fondation — 6 j sans IA, 2,5 j avec IA — est mon estimation, pas une note.**
L'échelle du PRD chiffre des fonctionnalités ; ce socle n'en est pas une. Sa raison : sur
une stack courante, un dev solo pose l'architecture, le projet, la chaîne de tests, la CI
et les fondations du design system en une semaine environ. Le rapport n'y est que de
2,4 × parce que les choix structurels se décident, ne se délèguent pas, et que le premier
déploiement réel se paie au prix réel. Elle est comptée une fois, avant `s01`.

**En euros, à 450 € / jour** : **22 050 €** sans IA · **8 550 €** avec IA.

## Les complexités qui méritent un mot

Aucune des 16 notes ne me paraît fausse. Deux remarques quand même, parce qu'elles pèsent
sur le chiffrage :

- **`s06-devis-depuis-ouvrage` est le 3 le plus lourd du fichier** : ouvrage type appliqué,
  quantités ajustées, ligne libre, TVA unique, total TTC, marge, brouillon, et des montants
  figés à la création. La note est juste sur l'échelle — ni intégration, ni paiement, ni
  rôle — mais elle est en haut de sa bande là où `s08` est en bas, et toutes deux sortent à
  2 jours. Si une story devait déborder, c'est celle-là.
- **`s12-mcp-lecture-domaine` expose six domaines, un jeton révocable et une trace** pour le
  même prix que `s16`, qui livre deux écrans d'administration et une frontière de rôle. Les
  deux sont des 4 sur l'échelle, et c'est correct ; la grille, elle, les paie pareil.

Rien à corriger dans `docs/stories.md` : les notes y suivent le signal de l'échelle, et
c'est la grille qui décide du prix.

## Le prix client

**Forfait : 16 650 € HT**, soit **37 jours** à 450 €.

Pourquoi ce montant, et pas un autre :

- Il est **placé entre les deux totaux** (19 j et 49 j), comme doit l'être tout forfait
  tenu à ce prix : sous le total avec IA je travaille à perte, au-dessus du total sans IA
  le client paie plus cher qu'un développeur solo.
- Il est **24 % sous le coût d'un dev solo** (22 050 €). C'est l'argument commercial, et il
  est vrai : le client paie moins que l'alternative qu'il peut aller chercher demain.
- Il laisse **18 jours d'écart** sur mon temps réel estimé, soit **8 100 € HT** de marge.
- Rapporté à ce temps réel, le **taux journalier effectif est de ≈ 876 €**. C'est ça, la
  vraie unité à surveiller — pas le forfait.

### Par lot, si la vente se fait lot par lot

Découpage repris de `docs/lots.md`, à la même proportion que le forfait global (76 % du
sans IA, arrondi au demi-jour) :

| Lot | Sans IA (j) | Avec IA (j) | Forfait (j) | Forfait (€ HT) | Écart (j) |
|---|---|---|---|---|---|
| Lot 1 — le devis envoyé (9 stories + Fondation) | 27 | 10,75 | 20,5 | 9 225 | 9,75 |
| Lot 2 — stock et tarifs (3 stories) | 6 | 2,25 | 4,5 | 2 025 | 2,25 |
| Lot 3 — l'agent branché (2 stories) | 8 | 3 | 6 | 2 700 | 3 |
| Lot 4 — l'encaissement (2 stories) | 8 | 3 | 6 | 2 700 | 3 |
| **Total** | **49** | **19** | **37** | **16 650** | **18** |

Le lot 1 concentre plus de la moitié du forfait **et** plus de la moitié de la marge. C'est
aussi le seul lot qui met l'hypothèse du PRD à l'épreuve : s'il n'y en avait qu'un à
vendre, c'est celui-là.

### Ce que le forfait ne couvre pas, et qui doit être dit avant signature

- Les **coûts récurrents** : hébergement de l'instance, service d'envoi d'e-mails,
  commission du prestataire de paiement. À la charge du client.
- Les **ouvrages types à paramétrer** : c'est son savoir-faire, donc son travail de
  saisie. Le produit fournit l'outil, pas le contenu.
- Tout ce qui est en *Out of scope* du PRD — la facturation en premier lieu.

## L'écart est périssable

L'écart entre les deux colonnes n'est pas une rente, c'est une **avance**. Trois
conséquences concrètes :

- **Ne jamais contracter sur la colonne avec IA.** Un forfait calé sur 19 jours
  n'absorberait aucun aléa et rendrait toute remontée impossible à défendre.
- **Cette colonne est publiée, donc elle doit être défendable à voix haute.** Le dépôt est
  public (choix assumé le 2026-12-01) : écrire ici un chiffre qu'on ne dirait pas au client
  serait une faute. Ce qui se défend : le forfait achète un produit livré, testé, revu et
  déployé — pas un décompte de journées — et l'écart paie l'outillage, les cycles ratés et
  le risque du forfait, qui reste de mon côté.
- **Quand le marché rattrape, c'est la grille qui bouge, pas le prix qu'on défend.** Le
  jour où un dev solo outillé fait une note 3 en 1 jour, c'est la colonne *sans IA* qui
  baisse — et le prix avec elle. Mieux vaut l'avoir vu venir dans ce fichier que dans une
  négociation.

## Vérification

**Recalcul à l'aveugle**, les 16 lignes de stories additionnées une à une, sans reprendre
les sous-totaux par note :

- Sans IA : 4 + 1 + 1 + 1 + 2 + 2 + 4 + 2 + 2 + 2 + 2 + 4 + 4 + 4 + 4 + 4 = **43 j**
- Avec IA : 1,5 + 0,5 + 0,5 + 0,5 + 0,75 + 0,75 + 1,5 + 0,75 + 0,75 + 0,75 + 0,75 + 1,5 +
  1,5 + 1,5 + 1,5 + 1,5 = **16,5 j**

**Par paquets de notes**, l'autre chemin :

- trois notées 2 → 3 × 1 = **3 j** sans IA · 3 × 0,5 = **1,5 j** avec IA
- six notées 3 → 6 × 2 = **12 j** sans IA · 6 × 0,75 = **4,5 j** avec IA
- sept notées 4 → 7 × 4 = **28 j** sans IA · 7 × 1,5 = **10,5 j** avec IA
- sous-total : 3 + 12 + 28 = **43 j** · 1,5 + 4,5 + 10,5 = **16,5 j**
- Fondation : **6 j** · **2,5 j** → total **49 j** · **19 j**

**Écart entre les deux chemins : 0 jour sur les deux colonnes.** Et la somme des quatre
lots vaut le total : 27 + 6 + 8 + 8 = 49 j sans IA · 10,75 + 2,25 + 3 + 3 = 19 j avec IA ·
20,5 + 4,5 + 6 + 6 = 37 jours de forfait.

**Troisième chemin, à l'aveugle et par un tiers** (2026-12-01) : un sous-agent en contexte
neuf a reçu la seule section *Grille*, a lu `docs/stories.md`, et n'a eu accès ni à ce
fichier, ni à `docs/lots.md`, ni à un chiffrage de l'historique git. Il rend **43 j** sans
IA sur les 16 stories, et les 16 lignes à la valeur attendue. Écart avec le sous-total
ci-dessus : **0 j, soit 0 %** — seuil fixé à 5 % (2,15 j). Au-delà, c'est la story
divergente qu'on corrige, jamais la grille. La ligne **Fondation** n'est pas recalculable
par ce chemin : elle ne figure pas dans `docs/stories.md`, et elle reste une estimation
assumée.

Distribution des notes recoupée avec l'en-tête de `docs/stories.md` : trois notées 2, six
notées 3, sept notées 4, aucune notée 5 — 16 stories, aucune story sans ligne.

## Mesurer, puis recalibrer

La colonne avec IA n'a aucune mesure derrière elle aujourd'hui. Ce qui la rendra vraie :
`docs/verif/<id>.md` et l'historique des cycles donnent, story après story, le temps réel
d'un `/ztp-flow` ou d'un cycle complet. **Après le lot 1 — neuf stories et la Fondation,
soit plus de la moitié du forfait — ce fichier est à reprendre** : si la colonne avec IA
dérape, le lot suivant se négocie sur des chiffres mesurés, pas sur cette grille. La
colonne sans IA, elle, ne bouge pas : elle décrit un travail que personne ne fera ici.

---

Prix client : 16 650 € HT (37 j à 450 €) · placé entre le total avec IA (19 j) et le total sans IA (49 j), 24 % sous le coût d'un dev solo, 18 j d'écart de marge

Recalcul à l'aveugle : 43 j sans IA sur les 16 stories (49 j avec la Fondation) · écart : 0 %
