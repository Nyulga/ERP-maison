# PRD — ERP maison

> **Révision 3** — 2026-12-01. Ce document fixe le **QUOI** et le **POURQUOI**, jamais le
> COMMENT. Toute story et tout plan sont mesurés contre son périmètre. Réglages du
> projet : `Merge mode: local` · `Target branch: dev` · `Plan validation: human` ·
> `Design source: internal`.
>
> Historique des révisions :
> - **Révision 1** — 2026-12-01. Cadrage initial à partir de `docs/brief.md`.
> - **Révision 2** — 2026-12-01, après la revue n°2 du découpage. Trois resserrements du
>   périmètre : le format d'import passe de « CSV ou Excel » au **CSV seul** (le classeur
>   Excel entre en *Out of scope*) ; l'**écriture MCP** est réduite au seul chemin du
>   critère de succès 5, l'écriture de l'agent sur les autres domaines entrant en *Out of
>   scope* ; et deux ajouts sont assumés — **TVA unique, total TTC et réglages
>   d'entreprise** inscrits aux features 1 et 6, avec la ligne libre du devis et le
>   comptage des devis envoyés.
> - **Révision 3** — 2026-12-01, après la revue n°6 du découpage. Deux ajouts assumés à la
>   feature 1 : **désactiver un membre** (jamais le supprimer, ses données restent
>   attribuées) et **protéger le dernier chef d'entreprise actif**. Conséquence sur la
>   feature 8 : un membre désactivé perd aussi l'accès de son agent.

## Idea validation

### Problem

Une TPE/PME du bâtiment — électricité, audiovisuel — n'a **pas de logiciel de gestion
de projet**. Elle gère ses chantiers à l'ancienne, avec un empilement d'outils qui ne se
parlent pas : une suite bureautique pour les mails et les fichiers, un logiciel pour les
devis, souvent un autre pour les factures, un troisième pour la comptabilité, un tableau
blanc ou un tableur pour le planning, un cahier ou rien pour le stock.

Ce que ça coûte, tous les jours :

- la même information **ressaisie trois fois** — besoin chantier, devis, facture ;
- un **devis qui ignore le stock** : on chiffre du matériel sans savoir ce qu'on a ;
- une **facture qui ignore ce qui a été réellement posé** ;
- **aucune vue de la rentabilité** d'un chantier avant qu'il soit terminé, parfois bien
  après.

### Target users

Une entreprise d'une **dizaine de personnes**. Ce périmètre ne sert que les rôles de
bureau ; le terrain est hors périmètre.

| Rôle | Dans ce périmètre | Accès aux marges |
|---|---|---|
| Chef d'entreprise | produit et envoie les devis, voit tout | oui |
| Chargé d'affaire | produit les devis | oui |
| Secrétaire / administratif | clients, devis, suivi | oui |
| Chef de chantier, technicien, ouvrier | hors périmètre (voir *Out of scope*) | non |
| Client de l'entreprise | reçoit le devis par mail, rien d'autre | non |

**Utilisateur principal** : celui qui produit les devis — chef d'entreprise ou chargé
d'affaire. C'est son quotidien que ce périmètre change.

### Hypothesis to verify

**Un devis produit depuis la bibliothèque d'ouvrages types et le stock est assez bon
pour partir chez le client sans être refait dans l'ancien logiciel.**

C'est la seule croyance qui fait abandonner un outil payant déjà en place. Si elle est
fausse, l'entreprise garde les deux outils, ressaisit davantage, et abandonne le nôtre.

**Signal mesurable** : sur un mois d'usage réel, **au moins 8 devis sur 10 sont envoyés
depuis l'ERP**, sans ressaisie ailleurs.

**Cette hypothèse n'a pas été vérifiée avant de construire.** Aucun test préalable,
aucun entretien utilisateur formalisé : elle repose sur l'expérience métier du PO. Le
premier périmètre est précisément ce qui la met à l'épreuve.

## Starting point

- Situation : **nouveau projet** — dépôt vide, aucun code existant.
- Product type : **web application**.

L'application mobile installée (iOS + Android, socle unique) est un **périmètre
séparé**, pas un abandon : voir *Out of scope*. Trois raisons de ne pas la mettre ici —
l'hypothèse porte sur le devis, qui se fait au bureau ; la publication sur les stores
impose des comptes développeur et une validation à chaque mise à jour ; et elle sert à
consulter un planning et des chantiers qui n'existent pas encore.

## Reference

**Aucune.** Pas de produit à copier, pas de système à remplacer fonction par fonction,
pas de maquettes existantes. L'*Idea validation* ci-dessus porte le cadre seule — ce qui
évite aussi de se laisser tirer vers les fonctionnalités d'un logiciel du marché qu'on
n'a aucun besoin d'égaler.

## Perimeter

### In scope (core loop)

La boucle à prouver : **un chantier → son besoin matériel via un ouvrage type →
confronté au stock → un devis chiffré avec sa marge → envoyé au client**.

| Feature | Complexity (1-5) | Why this score |
|---|---|---|
| Authentification et rôles de bureau | 4 | Permissions **côté serveur**, jamais côté interface seule. Couvre l'accès (connexion, session, cloisonnement par entreprise) et l'**administration** réservée au chef d'entreprise : créer un membre, lui attribuer un rôle, **désactiver un membre** qui quitte l'entreprise (jamais le supprimer : ses données restent attribuées), fixer les réglages de l'entreprise (taux horaire de main d'œuvre, taux de TVA). L'entreprise ne peut jamais se retrouver **sans chef d'entreprise actif**. Tout le reste s'appuie dessus et aucune donnée d'entreprise ne peut être exposée sans. Gagne sa place parce qu'elle est le socle, pas une fonctionnalité parmi d'autres. |
| Clients | 2 | Formulaire, persistance, liste, recherche. Pas de segmentation, pas d'historique relationnel. |
| Chantiers | 2 | Un client, une adresse, une période. Formulaire et liste. Ni phases, ni lots, ni pointage. |
| Catalogue produits et stock | 3 | Logique métier et plusieurs états : quantité en stock, entrées et sorties tracées (qui, quand, pour quel chantier), confrontation d'un devis au stock disponible. Pas de réservation de stock par un devis — hors périmètre. Prix de vente saisis à la main, prix d'achat alimentés par l'import de tarifs ou saisis. |
| Bibliothèque d'ouvrages types | 3 | Les modèles de chantier — nomenclature de matériel et temps de pose — que l'entreprise paramètre. Logique de composition et de duplication. C'est la brique qui rend le devis reproductible. |
| Devis depuis un ouvrage type, relié au stock, avec marge | 3 | Le cœur : choisir l'ouvrage, ajuster les quantités, ajouter une ligne libre, confronter au stock, chiffrer matériel et main d'œuvre, appliquer **un taux de TVA unique** pour obtenir un total TTC, calculer la marge. Plusieurs états (brouillon, envoyé, accepté, refusé) et un comptage des devis envoyés et acceptés sur une période, qui sert la mesure du critère de succès 4. Le taux horaire de main d'œuvre et le taux de TVA sont des **réglages de l'entreprise**. |
| PDF du devis et envoi par mail | 4 | Dépendance externe sur le chemin critique : un service d'envoi d'e-mails, avec un coût au volume. Gagne sa place parce qu'un devis qui ne part pas chez le client ne prouve rien — le signal d'hypothèse se mesure sur les devis **envoyés**. |
| Serveur MCP sur les domaines de l'ERP | 4 | Signal le plus fort : une intégration doublée de rôles. Expose **en lecture** chantiers, clients, catalogue, stock, ouvrages types et devis à l'agent du client, et **en écriture le seul chemin du scénario cible** : créer un chantier et préparer un devis brouillon (voir le critère de succès 5). L'écriture sur les autres domaines reste dehors. Accès **limité au rôle de l'utilisateur** qui l'a branché — aucun outil d'administration n'est exposé —, jeton révocable, **jeton d'un membre désactivé refusé**, trace de chaque action. Gagne sa place parce que c'est l'identité du produit (arbitrage 16 du brief) et que l'agent vit hors de l'ERP : c'est une porte d'entrée sur toutes les données de l'entreprise. |
| Encaissement d'un devis accepté par lien de paiement | 4 | Signal le plus fort : un paiement. Un prestataire de paiement externe, un lien envoyé au client, une notification de paiement à vérifier et à rapprocher du devis. Gagne sa place parce qu'elle raccourcit le délai d'encaissement — la seule fonctionnalité du périmètre qui rapporte de l'argent directement. |
| Catalogue fournisseur par import d'un fichier de tarifs | 3 | Déposer un fichier **CSV** et mettre à jour les prix d'achat du catalogue : correspondance des références, création des produits absents, rejet des lignes illisibles, rapport d'import. **Aucune dépendance externe** — la fonctionnalité accepte un fichier, quelle qu'en soit l'origine, y compris un fichier monté à la main. C'est ce qui la rend constructible alors que l'accès aux catalogues des distributeurs n'est pas confirmé. |

Scale: 1 trivial CRUD · 2 form + persistence + list · 3 business logic / several states · 4 integrations, payments, roles · 5 real-time, migrations, external systems. A 5 is an out-of-scope candidate — keep it only if it IS the core value.

Dix fonctionnalités, **aucune à 5**, et **quatre notées 4** dont la place est justifiée
ligne par ligne : les rôles, l'envoi au client, le serveur MCP et l'encaissement.

### Out of scope

Exhaustivement, et chaque ligne est un choix, pas un oubli :

**Terrain et mobilité**
- Application mobile installable (iOS, Android, socle unique) — périmètre suivant.
- Consultation du planning et du chantier du jour par un ouvrier ou un technicien.
- Validation d'étapes d'intervention.
- Prise et envoi de photos de chantier.
- Scan de code-barres pour les sorties de stock — saisie manuelle dans ce périmètre.
- Mode hors connexion.
- Notifications push.

**Argent**
- Facturation : factures, acomptes, situations de travaux, TVA multiple, autoliquidation,
  mentions légales BTP, retenue de garantie, relances impayés.
- Facturation électronique et raccordement à une PDP agréée.
- Encaissement **en présence du client** : sans contact sur le téléphone du technicien,
  lecteur de carte physique. Seul le lien de paiement est dans le périmètre.
- Remboursement, paiement en plusieurs fois, acompte, échéancier.
- Export comptable et pré-comptabilité.
- Comptabilité générale — définitivement hors produit.

**Intelligence artificielle**
- **Écriture par l'agent** sur les clients, le catalogue, les ouvrages types et les
  mouvements de stock : l'agent lit ces domaines, il n'y écrit pas.
- Agent **intégré à l'ERP** : fenêtre de chat contextuelle, dictée de chantier dans la
  fenêtre projet, saisie vocale. L'agent vit dans l'application cliente de l'utilisateur,
  branchée sur le serveur MCP.
- Modèle de langage hébergé par le produit, local ou appelé par API, et tout coût de
  modèle à sa charge.

**Reste du périmètre ERP**
- Planning des chantiers et des personnes, congés et absences.
- Espace client externe — le client reçoit un devis par mail, il ne se connecte à rien.
- **Connexion directe** aux catalogues fournisseurs (Rexel, Sonepar…) : API, EDI,
  punch-out, disponibilité des références en temps réel. Seul l'import d'un fichier de
  tarifs est dans le périmètre.
- **Lecture d'un classeur Excel** à l'import : le format retenu est le CSV.
- Commandes fournisseur, accusés de réception, réception en stock, remises négociées par
  fournisseur.
- Rattachement des mails reçus à un chantier ou à un client.
- Boîte mail intégrée.
- Rentabilité par chantier, pointage des heures.
- Paie et ressources humaines.
- Plusieurs dépôts, stock camion, inventaire, numéros de série, seuils de
  réapprovisionnement, retours de chantier.

**Produit et commerce**
- Multi-société, inscription en ligne, abonnements, facturation des abonnés, support
  multi-clients — l'horizon SaaS reste un horizon.
- Devenir sa propre PDP agréée.

### Differentiation

Ce n'est pas « faire mieux les devis » ni « faire mieux le stock » : c'est **réunir en un
seul endroit ce qui est aujourd'hui éclaté entre quatre ou cinq outils**, et faire
circuler l'information d'un bout à l'autre — du besoin chantier au devis, du devis au
stock.

Deux limites assumées, parce qu'on remplace des outils en place :

- **On ne remplace pas tout.** La suite bureautique reste. La comptabilité reste chez
  l'expert-comptable. L'ERP s'y raccordera plus tard au lieu de prétendre les absorber.
- **Un outil unique n'est utile que s'il est complet sur son périmètre.** Un module de
  devis à moitié fait ne remplace pas le logiciel existant : l'entreprise garde les deux,
  ressaisit davantage, et abandonne. D'où un périmètre restreint mais **fini**.

Deux partis pris qui distinguent le produit de ce que fait le marché : la
**bibliothèque d'ouvrages types** appartient à l'entreprise et rend chaque devis
vérifiable et reproductible ; et l'**instance dédiée hébergée en France** donne un
cloisonnement physique des données plutôt qu'une place dans une base partagée.

## Constraints

**Humaines**
- Le PO n'est pas développeur : tout passe par l'IA. Le code doit rester lisible,
  modulaire et testé — un ERP illisible devient vite immaintenable.
- Langue de l'interface et de la documentation : **français**.

**Déploiement**
- **Une seule entreprise**, sur une **instance dédiée hébergée**, **données en France**.
- Horizon SaaS : **rattacher chaque donnée à une entreprise dès le départ**, sans
  construire la machinerie SaaS. Aucune requête ne doit supposer qu'il n'y a qu'une
  entreprise.
- Une dizaine d'utilisateurs ; trois à quatre concernés par ce périmètre.
- Hébergeur précis non choisi.

**Dépendances et coûts**
- Un **service d'envoi d'e-mails** est sur le chemin critique du périmètre, avec un coût
  au volume.
- Coûts récurrents dès le premier jour : hébergement et envoi de mails.
- **Prix d'achat par import d'un fichier de tarifs**, ou saisis à la main. Aucune
  connexion directe aux catalogues des distributeurs dans ce périmètre, et cet accès
  n'est pas acquis pour la suite (API, EDI ou punch-out à confirmer auprès d'eux).
  L'import ne suppose rien de leur part : il accepte un **CSV**, d'où qu'il vienne — un
  tarif reçu en Excel s'exporte en CSV en deux clics, et le produit n'embarque pas de
  lecteur de classeur dans ce périmètre. **Ce qui reste à confirmer, c'est que ton distributeur fournisse un tel
  fichier** — s'il n'en fournit aucun, l'import ne sert qu'à des tarifs montés à la main.

**Réglementaire**
- La **facturation électronique obligatoire** arrive ; elle est hors de ce périmètre, mais
  le calendrier de la réforme est à revérifier sur impots.gouv.fr avant tout choix
  technique sur la facture. On ne code pas une PDP, on s'y raccorde.
- Données de clients et de salariés : hébergement en France, à traiter comme tel.

**Process**
- Stack, structure, schéma de données et conventions ne sont **pas** décidés ici : ce
  document fixe le quoi et le pourquoi. Ils relèvent de la phase architecture.
- Les stories atterrissent sur `dev` ; `main` n'est atteinte que par pull request.

**Juridique, à ne pas découvrir en route**
- L'encaissement est rattaché à un **devis accepté**, pas à une facture — la facturation
  est hors périmètre. Or un paiement encaissé doit donner lieu à une facture. Tant que la
  facturation reste dehors, **l'entreprise émet la facture dans son outil actuel** et le
  rapprochement avec l'encaissement est manuel. C'est une limite assumée du périmètre, pas
  un oubli.

## Success criteria

Le périmètre livré et **en production**, plus le signal d'hypothèse :

1. **Les 10 fonctionnalités en production** sur l'instance dédiée hébergée en France,
   utilisées par les rôles de bureau de l'entreprise.
2. **Un devis de chantier courant produit en moins de 15 minutes**, de la création du
   chantier à l'envoi du mail au client.
3. **Au moins 10 ouvrages types** paramétrés dans la bibliothèque — les chantiers les
   plus fréquents de l'entreprise.
4. **Signal d'hypothèse : au moins 8 devis sur 10 envoyés depuis l'ERP** sur un mois
   d'usage réel, sans ressaisie dans l'ancien logiciel.
5. **Le scénario cible exécutable depuis l'agent du client** : un chantier créé et un
   devis brouillon produit de bout en bout via le serveur MCP, sans ouvrir l'ERP.
6. **Au moins un devis encaissé de bout en bout** : lien envoyé, paiement du client,
   devis marqué payé dans l'ERP sans intervention manuelle sur le statut.

Les critères 1, 2, 3, 5 et 6 mesurent la livraison. Le critère 4 seul dit si le produit
valait la peine d'être construit.
