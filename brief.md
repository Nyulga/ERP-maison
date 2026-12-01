# Brief — ERP pour entreprise d'électricité / audiovisuel

> Document d'intention brut, dicté par le PO le 2026-12-01. Ce n'est **pas** un PRD :
> il sert de matière première à `/ztp-prd`. Les arbitrages rendus à ce jour sont
> en section 7, les questions encore ouvertes en section 8.

## 1. Intention

Construire un **ERP métier complet** pour une entreprise d'installation
électricité / audiovisuel : de la prise d'affaire au chantier livré et facturé,
avec un **agent IA branché en MCP** sur l'ensemble des données.

Le fil directeur : un chargé d'affaire décrit son chantier en langage naturel,
l'ERP en déduit le besoin matériel, le confronte au stock, et produit le devis.

### 1.1 Scénario cible (exemple donné par le PO)

L'artisan dit simplement : « J'ai une installation photovoltaïque de 6 kW à
faire chez un client, prépare-moi le chantier. »

L'ERP, via l'agent, enchaîne :

1. Consulter les **tarifs et la disponibilité fournisseurs**.
2. Vérifier le **stock** de l'entreprise.
3. Préparer le **devis** (matériel + main d'œuvre).
4. Calculer la **marge**.
5. Proposer un **planning** selon les disponibilités des salariés.
6. Préparer le **mail au client**.

Où ce scénario s'exécute : au départ, **dans l'agent du client branché en MCP**
(arbitrage 16), pas dans une fenêtre de l'ERP. Les six étapes sont les mêmes —
ce sont des appels d'outils sur le serveur MCP — seul le lieu change.

C'est la cible, et c'est le bon cap. Quatre points à dire honnêtement dessus :

- **Ce scénario traverse six modules** (3.1 à 3.5, 3.7, 3.8). Il suppose que le
  stock, le catalogue, les prix d'achat, les congés et le planning existent
  déjà **et soient fiables**. Ce n'est donc pas la première chose à livrer ;
  l'ordre de livraison est du ressort du PRD (voir section 5).
- **Chaque étape s'arrête sur une proposition**, jamais sur un envoi. Devis,
  réservation de stock, affectation de salariés et mail sont **préparés** ;
  l'humain relit et déclenche. Un mail parti seul chez un client, ou un salarié
  affecté sans accord, c'est un incident — pas une fonctionnalité.
- **Deux dépendances ne sont pas acquises** : les tarifs et la disponibilité
  fournisseurs en temps réel (voir 3.4 — accès non garanti), et les
  disponibilités salariés, qui supposent que congés et absences soient saisis
  dans l'outil (voir 3.2). Sans ces deux briques, l'agent devine — et un devis
  deviné est pire que pas de devis.
- **« 6 kW » doit se traduire en nomenclature** : panneaux, onduleur, coffrets
  AC/DC, câble, fixations, protections, main d'œuvre. **Arbitré (PO,
  2026-12-01) : une bibliothèque d'ouvrages types**, paramétrée par
  l'entreprise. L'agent choisit l'ouvrage, ajuste les quantités et le chiffre ;
  il ne conçoit pas l'installation. C'est ce qui rend le devis vérifiable et
  reproductible d'une affaire à l'autre. Contrepartie à assumer : ces ouvrages
  types doivent être saisis — les chantiers les plus fréquents d'abord. C'est un
  module à part entière pour le PRD.

## 2. Utilisateurs et rôles

Rôles cités (liste à confirmer et à compléter) :

| Rôle | Ce qu'il fait | Accès sensibles |
|---|---|---|
| Chef d'entreprise | tout voir, arbitrer, valider | compta, marges, RH |
| Secrétaire / administratif | devis, factures, compta, courrier | compta, clients |
| Chef de chantier | planning de son chantier, équipe, sorties de stock | pas la compta |
| Technicien | ses interventions, matériel, comptes rendus | — |
| Ouvrier | son planning, ses sorties de stock | — |
| Client (externe) | suivi de son chantier, ses devis / factures | ses données seules |

Exigences de fond :

- **Permissions côté serveur**, par rôle, jamais côté interface seule.
- Un ouvrier ne doit **pas** voir la compta ni les marges.
- Le client externe est l'utilisateur d'un **espace séparé**, pas un rôle interne.
- À cadrer : rôles cumulables ? permissions fines (par capacité) ou rôles figés ?
  périmètre par chantier (un chef de chantier voit-il les autres chantiers) ?


### 2.1 Pour qui ?

**La cible : une TPE / PME du bâtiment** — électricité, audiovisuel — qui n'a
**pas de logiciel de gestion de projet** et qui gère ses chantiers à
l'ancienne. Le suivi existe dans les têtes, dans des tableurs et dans des
outils séparés, mais **aucune plateforme ne regroupe l'ensemble**.

À l'intérieur de cette entreprise, trois publics, pas un seul :

1. **L'équipe interne** — une dizaine de personnes (voir 4) : chef
   d'entreprise, secrétariat, chefs de chantier, techniciens, ouvriers.
   **Répartition à confirmer** : combien de techniciens et d'ouvriers ? C'est
   ce qui dit si l'application mobile sert deux personnes ou sept.
2. **Les clients de l'entreprise** — utilisateurs de l'espace externe (devis,
   factures, suivi, paiement). À confirmer : particuliers, professionnels, ou
   les deux ? Des syndics, bailleurs ou collectivités ont des circuits de
   commande et de facturation différents, et ça se voit dans l'ERP.
3. **L'expert-comptable** — destinataire des exports (voir 3.6). Pas un
   utilisateur de l'ERP, mais un consommateur de ses sorties.

Utilisateur principal, celui dont le quotidien change le plus : **celui qui
produit les devis** — chef d'entreprise ou chargé d'affaire. C'est lui que
vise le scénario 1.1. Les gars du terrain sont les plus nombreux, mais leur
usage est plus étroit : planning, étapes, photos, stock, encaissement.

### 2.2 Ce qu'elles font aujourd'hui, sans l'ERP

Pas de logiciel de gestion de projet, et un empilement d'outils qui ne se
parlent pas. La situation typique :

| Besoin | Outil actuel typique |
|---|---|
| Mails, notes, fichiers partagés | une suite bureautique (Microsoft 365, Google Workspace) |
| Devis | un logiciel de devis, un tableur, ou du traitement de texte |
| Factures | souvent un autre logiciel |
| Comptabilité | un troisième, ou directement le cabinet |
| Planning | tableau blanc, agenda partagé, tableur |
| Stock | un tableur, un cahier, ou rien — on va voir au dépôt |
| Transmission au terrain | téléphone, SMS, messagerie de groupe, papier le matin |
| Photos de chantier | dans le téléphone des gars, puis dans une messagerie |

Ce que ça produit, et qu'on retrouve partout : la même information ressaisie
trois fois, un devis qui ignore ce qu'il y a en stock, une facture qui ignore
ce qui a été réellement posé, et aucune vue de la rentabilité d'un chantier
avant qu'il soit terminé — parfois bien après.

**La proposition de valeur est là.** Ce n'est pas « faire mieux les devis » ni
« faire mieux le stock » : c'est **réunir en un seul endroit ce qui est
aujourd'hui éclaté entre quatre ou cinq outils**, et faire circuler
l'information d'un bout à l'autre — du besoin chantier au devis, du devis au
stock, du stock à la facture, de la facture à la compta.

Deux limites à tenir, puisqu'on remplace des outils en place :

- **On ne remplace pas tout.** La suite bureautique reste (mails, fichiers,
  notes) ; la comptabilité reste chez l'expert-comptable (voir 3.6). L'ERP s'y
  raccorde au lieu de prétendre les absorber.
- **Un outil unique n'est utile que s'il est complet sur son périmètre.** Un
  module de devis à moitié fait ne remplace pas le logiciel de devis existant :
  l'entreprise garde les deux, ressaisit davantage, et abandonne. C'est
  l'argument le plus fort pour un périmètre restreint mais **fini**.
## 3. Domaines fonctionnels demandés

### 3.1 Projets / chantiers

- Un chantier = un client, une adresse, une période, une équipe affectée.
- Affectation d'**équipes** et de personnes au chantier.
- Besoin matériel saisi dans le chantier (ex. « 3 panneaux solaires,
  4 disjoncteurs, 1 passerelle ») — **relié au stock**, pas ressaisi.
- À cadrer : chantier / projet / affaire / intervention — un seul objet ou
  plusieurs niveaux ? phases et lots ? pointage des heures ?
  rentabilité par chantier ?

### 3.2 Planning

- Planning des chantiers **et** des personnes, considéré comme central.
- À cadrer : quelle vue (semaine, Gantt, calendrier), conflits d'affectation,
  congés et absences, planning consultable sur le terrain.

### 3.3 Stock

- Un **stock principal**, avec **scan de produits** (code-barres / QR).
- Sortie de matériel en quantité, tracée : qui, quand, pour quel chantier.
- **Réservation / affectation** du stock depuis le chantier.
- À cadrer : plusieurs dépôts ? stock camion par technicien ? inventaire ?
  numéros de série ? seuils de réapprovisionnement ? retours de chantier ?

### 3.4 Fournisseurs et achats

- Se brancher aux **catalogues et tarifs fournisseurs** du métier
  (type Rexel, Sonepar).
- À vérifier avant toute promesse : ces distributeurs n'exposent pas
  nécessairement une API publique ouverte. Les voies réelles sont souvent
  l'EDI, le punch-out (OCI / cXML) ou un export catalogue sous contrat.
  **Je ne sais pas** ce que chacun propose aujourd'hui — à confirmer auprès
  d'eux, et ça conditionne lourdement ce module.
- À cadrer : commandes fournisseur, accusés de réception, réception en stock,
  prix d'achat et remises négociées, mise à jour du catalogue.

### 3.5 Devis et factures

- Devis à partir du besoin chantier : matériel + main d'œuvre.
- **Bibliothèque d'ouvrages types** (arbitré, voir 1.1) : des modèles de
  chantier — nomenclature de matériel et temps de pose — que l'entreprise
  paramètre et qui servent de base aux devis. C'est la brique qui rend
  l'automatisation fiable, et elle est à la charge de l'entreprise.
- Facturation, acomptes, situations de travaux (courant dans le bâtiment).
- **Facturation électronique obligatoire en France.**
  Attention : le calendrier de la réforme a été reporté plusieurs fois et mes
  informations s'arrêtent à mi-2026. Ce que je crois savoir, **à revérifier sur
  impots.gouv.fr avant tout choix technique** : réception obligatoire pour
  toutes les entreprises à partir de septembre 2026, émission par paliers
  (grandes entreprises et ETI d'abord, PME et TPE un an plus tard), passage
  obligatoire par une **Plateforme de Dématérialisation Partenaire (PDP)**
  agréée, formats Factur-X / UBL / CII.
  Conséquence de cadrage : on ne code pas une PDP, **on s'y raccorde**.
- À cadrer : TVA (taux multiples, autoliquidation), mentions légales BTP,
  retenue de garantie, relances impayés.

### 3.6 Comptabilité

- Accès réservé : chef d'entreprise, secrétaire.
- **Arbitré (PO, 2026-12-01) : pré-compta + export vers l'expert-comptable.**
  Pas de comptabilité générale maison — ni plan comptable, ni grand livre, ni
  bilan. Formulé « pour le moment » : si le besoin évolue, ce sera un module à
  part entière, pas une extension du reste.
- À cadrer : format d'export (FEC, ou le format demandé par le cabinet), et
  quoi exporter exactement (ventes, achats, encaissements, à quelle fréquence).

### 3.7 Gestion des mails

- **Arbitré (PO, 2026-12-01) : rattachement.** Les mails reçus se rattachent à
  un chantier ou à un client. **Pas** de boîte mail intégrée dans l'ERP.
- Ne pas confondre avec l'**envoi** : le brief demande par ailleurs que l'ERP
  envoie le devis et la facture (voir 3.5, 3.11) et prépare le mail client
  (voir 1.1). C'est de l'envoi transactionnel, nécessaire, et c'est un sujet
  distinct d'une messagerie intégrée.
- À cadrer : comment le mail entre dans l'ERP (transfert vers une adresse
  dédiée, connexion à la boîte existante, dépôt manuel) ? rattachement
  automatique ou à la main ? qui voit les mails rattachés ?

### 3.8 Agent IA (MCP)

- Un **serveur MCP** exposant les domaines de l'ERP (stock, chantiers,
  catalogue, devis, ouvrages types) à un agent.
- Deux usages cités :
  1. **Chatbot contextuel** — petite fenêtre de chat : « regarde si j'ai tout
     ça en stock ».
  2. **Dictée de chantier** — dans la fenêtre projet, décrire le chantier et
     laisser l'agent établir le besoin matériel puis le devis.
- **Arbitré (PO, 2026-12-01) : on démarre avec le serveur MCP seul.** Les deux
  usages ci-dessus sont des fenêtres **dans** l'ERP : ils supposent un modèle
  que l'ERP peut appeler, ils sont donc **reportés**. Au départ, l'utilisateur
  branche son propre agent sur le serveur MCP et travaille depuis celui-ci.
  Un agent intégré — local ou par API — reste possible plus tard (voir 4.1).
- **Saisie vocale** : dicter au lieu de taper (point tranché, voir 3.9).
  À cadrer : dictée par le clavier du téléphone, ou transcription côté serveur ?
- Scénario cible complet, étape par étape : voir 1.1.
- Non négociable à cadrer : l'agent **propose**, un humain **valide**. Un devis
  client ou une sortie de stock ne part pas sur une décision d'IA non relue.
- À cadrer : quel modèle, quel coût par devis, quelles permissions pour l'agent
  (hérite-t-il du rôle de l'utilisateur ?), traçabilité de ses actions.

### 3.9 Authentification

- Authentification interne (les salariés) et **authentification client**
  (espace externe), séparées.
- **Tranché (PO, 2026-12-01) : « authentification parole » = saisie vocale**,
  c'est-à-dire dicter au lieu de taper. Ce n'est donc pas un sujet
  d'authentification : la saisie vocale est traitée en 3.8. Pas d'empreinte
  vocale comme facteur d'authentification.
- À cadrer : mot de passe + second facteur ? connexion simplifiée sur le
  téléphone du technicien (code court, biométrie du téléphone) ?

### 3.10 Terrain : web app + application mobile

Arbitré : **les deux**. Une web app pour le bureau, et une **application mobile
sur téléphone** pour le terrain — pour tout le monde, ouvriers compris.

Ce que l'application mobile doit permettre :

- Consulter **son** planning et **son** chantier du jour.
- **Valider chaque étape** de l'intervention.
- **Prendre et envoyer des photos** depuis le chantier.
- Scanner les sorties de stock (voir 3.3).
- Encaisser un paiement en fin d'intervention (voir 3.11).

**Arbitré (PO, 2026-12-01) : application installable** depuis les stores
(App Store / Play Store), pas une PWA. Ce que ça implique, à assumer au PRD :

- Un compte développeur **Apple** (abonnement annuel) et un compte **Google
  Play** (frais d'inscription). **Je ne garantis pas les montants actuels** —
  à vérifier chez Apple et Google.
- Chaque mise à jour passe par la **validation d'Apple et de Google**. On ne
  corrige pas un bug en cinq minutes comme sur le web.
- **Arbitré (PO, 2026-12-01) : un seul code pour iOS et Android** — un socle
  commun, pas deux développements natifs. Quelle technologie exactement :
  voir 8.
- **Hors connexion : non exigé** (PO, 2026-12-01) — le réseau sera disponible
  la plupart du temps. Garde-fou recommandé malgré tout, et peu coûteux : une
  **file d'attente locale** pour les photos et les validations d'étape, qui
  repart quand le réseau revient. « La plupart du temps » n'est pas
  « toujours », et une validation d'étape perdue sur un chantier, c'est un
  litige avec le client.

À cadrer également : où vont les photos (stockage, poids, qui peut les voir) ?
Une étape validée reste-t-elle modifiable, et par qui ? Notifications push ?

### 3.11 Encaissement sur site (paiement par carte)

Besoin : l'intervention terminée, si le client veut payer tout de suite, le
technicien encaisse depuis l'application. Sinon la facture part par mail
automatiquement.

**Arbitré (PO, 2026-12-01) : le lien de paiement suffit pour démarrer.** Ni
sans-contact sur le téléphone du technicien, ni lecteur de carte physique.

Stripe est cité. **À sourcer avant toute promesse** — mes informations
s'arrêtent à mi-2026, donc tout ce qui suit est à revérifier chez l'opérateur :

- **Lien de paiement** (Stripe Payment Links / Checkout) : le client paie sur
  son propre téléphone, via un lien SMS/mail ou un QR code affiché par le
  technicien. Aucun matériel, aucune contrainte « carte présente ».
  **Retenu pour démarrer.**
- **Sans contact sur le téléphone du technicien** (Tap to Pay) : Stripe le
  propose sur iPhone et Android, mais la disponibilité est **pays par pays** et
  **je ne garantis pas** l'état en France aujourd'hui. Écarté pour l'instant.
- **Lecteur de carte physique** (Stripe Terminal) : fiable, mais c'est du
  matériel à acheter et à gérer par technicien. Écarté pour l'instant.

Alternatives à comparer, pas seulement Stripe : SumUp, Adyen, Mollie, et les
offres d'encaissement des banques.

Ne pas confondre les deux sujets : un prestataire de paiement encaisse
l'**argent**, il n'émet pas la **facture conforme**. La facturation
électronique reste du ressort de la PDP (voir 3.5).

À cadrer : acompte avant intervention ou solde après ? rapprochement
paiement ↔ facture, remboursements, qui voit les encaissements (pas l'ouvrier),
frais par transaction acceptés, paiement en plusieurs fois ?

## 4. Contraintes connues

- Le PO n'est pas développeur : tout passe par l'IA, donc le code doit rester
  lisible, modulaire et testé — un ERP illisible devient vite immaintenable.
- Langue de l'interface et de la documentation : français.
- **Une dizaine d'utilisateurs par entreprise** (PO, 2026-12-01). Un ERP pour
  une équipe de dix personnes, pas pour cent : ça allège beaucoup de choix
  techniques.
- **Une seule entreprise** pour l'instant, avec un **horizon SaaS** (voir 4.1).
  Conséquence sur le modèle de données : rattacher chaque donnée à une
  entreprise dès le départ, même s'il n'y en a qu'une.
- Hébergement : **instance dédiée hébergée, données en France** (PO,
  2026-12-01). Reste à choisir l'hébergeur (voir 8).
- Terrain : **web app + application mobile installable, un seul code iOS +
  Android** — voir 3.10.

### 4.1 Modèle de distribution et hébergement

**Arbitré (PO, 2026-12-01)** : on part sur **une seule entreprise**, installée
sur une **instance dédiée hébergée** — un serveur chez un hébergeur, dédié à
cette entreprise, ses données isolées, aucune base partagée. Pas de produit
multi-clients pour l'instant.

**Horizon assumé** : si ça fonctionne bien, cette installation sert de base à
un **SaaS en ligne** vendu à plusieurs TPE/PME. Ce n'est pas un objectif de
livraison — c'est une direction qu'on ne se ferme pas.

Ce que cet arbitrage règle :

- **L'application mobile fonctionne.** Le serveur est joignable depuis
  n'importe quel chantier, sans tunnel, sans VPN sur les téléphones, sans
  ouverture de ports dans les locaux. C'était le conflit le plus sérieux du
  brief : il est levé.
- **Un seul déploiement à maintenir** : une mise à jour, un jeu de sauvegardes,
  un environnement à surveiller. Pour un projet mené par un non-développeur,
  c'est la différence entre tenable et intenable.
- **Le cloisonnement reste réel** : instance dédiée, base dédiée. Il est obtenu
  par l'hébergement, pas par le modèle de données.

Deux choses à tenir, à cause de l'horizon SaaS :

- **Ne pas coder « une seule entreprise » en dur.** Rattacher chaque donnée à
  une entreprise dès maintenant ne coûte presque rien et évite une reprise
  massive le jour où une deuxième arrive. Aucune requête ne doit supposer qu'il
  n'y en a qu'une. Recommandation ferme.
- **Ne pas construire la machinerie SaaS tout de suite** : inscription en
  ligne, abonnements, facturation des abonnés, support multi-clients. Rien de
  tout ça n'est utile aujourd'hui, et tout ça coûte cher. On garde la porte
  ouverte, on ne la franchit pas.

Sur l'**intelligence artificielle**, arbitrage du PO (2026-12-01) : **pas
d'API tierce payée à l'usage comme socle**. Deux voies retenues :

- **Branchement MCP** : l'ERP expose son serveur MCP (voir 3.8) et l'entreprise
  y branche son propre agent — Claude ou un autre client compatible. Le compte
  et le coût du modèle sont chez le client, aucune clé de modèle ne vit dans
  l'ERP. C'est la voie la moins chère et la plus rapide à ouvrir.
- **Modèle local** : un modèle tourne sur un serveur dédié, avec carte
  graphique. Aucune donnée ne sort, aucun coût à l'usage, mais un coût matériel
  et une qualité moindre qu'un grand modèle. **À sourcer** (voir 9).

Un point à ne pas laisser dans le flou : **ces deux voies ne couvrent pas la
même chose.**

- Le branchement MCP donne un agent **à côté** de l'ERP, dans une application
  cliente. C'est très puissant pour le chef d'entreprise, et ça ne coûte rien
  à l'ERP.
- Mais la **fenêtre de chat dans l'ERP** et la **dictée dans la fenêtre
  projet** — usages 1 et 2 de la section 3.8, et le scénario 1.1 — ont besoin
  d'un modèle que **l'ERP lui-même** peut appeler. Avec le MCP seul, ces deux
  fonctionnalités n'existent pas.

**Arbitré (PO, 2026-12-01) : on démarre avec le serveur MCP seul.** Il sert les
deux voies, ne coûte rien à l'usage, et permet de mesurer la valeur réelle de
l'agent avant d'acheter quoi que ce soit. Un **agent intégré** — modèle local
sur serveur dédié, ou API — est remis à plus tard et décidé à ce moment-là. Le
point de conception ne change pas : le modèle doit être **remplaçable derrière
une interface**.

Conséquence à accepter : **au départ, pas de fenêtre de chat dans l'ERP ni de
dictée dans la fenêtre projet** (voir 3.8). Le scénario 1.1 reste faisable
entier, mais depuis l'agent du client, pas depuis l'ERP.

Ce qui garde le modèle local crédible : la **bibliothèque d'ouvrages types**
(arbitrage 8) réduit la tâche à « reconnaître l'ouvrage et ajuster des
quantités » au lieu de « concevoir une installation ». C'est ce qui permet à un
petit modèle de suffire.

**Sécurité, à cadrer au PRD** : un agent externe branché en MCP s'exécute hors
de l'ERP. Son accès doit être **limité au rôle de l'utilisateur** qui l'a
branché, avec un jeton révocable et une **trace de chaque action**. C'est une
porte d'entrée sur l'ensemble des données de l'entreprise.

## 5. Un périmètre très large — le découpage appartient au PRD

Ce qui est décrit ci-dessus, ce sont **onze modules**, dont deux (comptabilité,
facturation électronique) touchent à des métiers réglementés. C'est beaucoup
pour un seul lot, et plusieurs modules dépendent des autres pour avoir une
valeur : l'agent IA a besoin que le stock, le catalogue, les ouvrages types et
le planning existent déjà, sinon il tourne à vide.

Constat posé, **sans arbitrage ici** : le découpage en versions et l'ordre de
livraison sont le travail du PRD, pas de ce document. C'est une décision
explicite du PO.

## 6. Hors périmètre présumé (à confirmer)

- Paie et RH, hors pointage des heures.
- Comptabilité générale complète — **confirmé hors périmètre**, voir 3.6.
- Boîte mail intégrée — **confirmé hors périmètre**, voir 3.7.
- Mode hors connexion complet sur l'appli mobile — **écarté**, voir 3.10.
- Devenir sa propre PDP agréée.

## 7. Arbitrages rendus (PO, 2026-12-01)

1. **Comptabilité** : export vers l'expert-comptable, pour le moment → 3.6
2. **Mails** : rattachement à un chantier / un client, pas de boîte intégrée → 3.7
3. **Taille** : 10 utilisateurs → 4
4. **Encaissement** : lien de paiement seul pour démarrer → 3.11
5. **Découpage en versions** : volontairement non traité dans ce brief, c'est
   le travail du PRD → 5
6. **« Authentification parole »** : saisie vocale, pas d'empreinte vocale → 3.9
7. **Application mobile** : installable depuis les stores, pas une PWA → 3.10
8. **Dimensionnement** : bibliothèque d'ouvrages types paramétrée par
   l'entreprise → 1.1 et 3.5
9. **Hors connexion** : non exigé, le réseau sera disponible la plupart du
   temps → 3.10
10. **Socle mobile** : un seul code pour iOS et Android → 3.10
11. **Société** : une seule entreprise par installation, donc mono-société par
    instance → 4, 4.1
12. **Hébergement** : instance dédiée hébergée, une seule entreprise au
    départ → 4.1
13. **Horizon SaaS** : possible plus tard si le produit fonctionne, mais ce
    n'est pas un objectif de livraison → 4.1
14. **Localisation des données** : France → 4
15. **IA** : modèle local ou branchement MCP sur l'agent du client — pas d'API
    tierce payée à l'usage comme socle → 4.1, 3.8
16. **IA, point de départ** : serveur MCP seul. L'utilisateur branche son
    propre agent ; pas d'agent intégré à l'ERP pour commencer → 4.1, 3.8

## 8. Questions encore ouvertes

1. **Technologie du socle unique** : React Native / Expo, Flutter, ou la web
   app empaquetée en application installable ? Choix de stack, donc PRD.
   Recommandation : rester sur **un seul écosystème** — un non-développeur
   assisté par l'IA s'en sort beaucoup mieux avec une technologie à suivre
   qu'avec deux. → 3.10
2. **Quel hébergeur** en France ? → 4
3. **Répartition des dix personnes** et **type de clients** (particuliers,
   professionnels, syndics) → 2.1

Reportées, à rouvrir quand la question se posera : agent intégré à l'ERP
(fenêtre de chat, dictée dans la fenêtre projet) et modèle local — machine,
coût, qualité. Voir 4.1 et 3.8.

## 9. À sourcer avant le PRD

Trois points que **je ne peux pas confirmer** et qui conditionnent des modules
entiers :

1. **Catalogues fournisseurs** (Rexel, Sonepar…) : quelle voie d'accès réelle
   aux tarifs et aux stocks — API, EDI, punch-out, export sous contrat ?
   À demander directement aux distributeurs. → 3.4
2. **Facturation électronique** : calendrier à jour de la réforme et choix
   d'une PDP agréée, à vérifier sur impots.gouv.fr. → 3.5
3. **Encaissement** : disponibilité, frais par transaction et contraintes du
   lien de paiement en France, chez Stripe ou chez un concurrent. → 3.11

## 10. Dépendances des features : paiement, rôles, service externe

Inventaire de ce que chaque fonctionnalité exige en plus du code. « Paiement »
= un coût récurrent ou une commission ; « service externe » = une dépendance
que l'entreprise ne maîtrise pas.

| Fonctionnalité | Paiement | Rôles concernés | Service externe |
|---|---|---|---|
| Chantiers, clients, stock, scan | non | selon rôle (voir 2) | — (caméra du téléphone) |
| Devis, ouvrages types | non | chef, secrétaire, chargé d'affaire | — |
| Facture papier / PDF | non | chef, secrétaire | — |
| **Facturation électronique** | **oui** — abonnement | chef, secrétaire | **PDP agréée** (3.5) |
| Envoi des devis et factures par mail | **oui** — au volume | chef, secrétaire | **service d'envoi d'e-mails** |
| Rattachement des mails reçus | selon la voie retenue | secrétaire, chef | **boîte mail existante** (3.7) |
| **Encaissement par lien de paiement** | **oui** — commission | chef, secrétaire ; technicien déclenche | **Stripe ou équivalent** + compte bancaire (3.11) |
| **Catalogues et tarifs fournisseurs** | **probablement** — contrat | acheteur, chef | **Rexel, Sonepar…** (3.4) |
| **Agent IA, dictée de chantier** | **oui** — par appel au modèle | hérite du rôle de l'utilisateur | **API d'un modèle de langage** (3.8) |
| Saisie vocale | non si clavier du téléphone | tous | service de transcription **si** côté serveur |
| **Application mobile installable** | **oui** — comptes développeur | tous les rôles terrain | **App Store, Play Store** (3.10) |
| Notifications push | non | terrain | **APNs / FCM** (Apple, Google) |
| Photos de chantier | **oui** — stockage | technicien, ouvrier ; chef en lecture | **stockage de fichiers** |
| Planning | non | chef, chef de chantier ; terrain en lecture | — |
| Espace client | non | **client externe** | — |
| Export comptable | non | chef, secrétaire | le cabinet (destinataire) |
| Authentification | selon la solution | tous | éventuel fournisseur d'identité (3.9) |
| Hébergement de l'ensemble | **oui** — mensuel | — | hébergeur |

Trois lectures à tirer de ce tableau :

- **Six dépendances externes sont sur le chemin critique** : PDP, envoi de
  mails, prestataire de paiement, catalogues fournisseurs, modèle de langage,
  stores Apple et Google. Chacune peut bloquer une fonctionnalité entière pour
  une raison qui n'a rien à voir avec le code — un contrat non signé, une
  validation refusée, une API fermée. Trois d'entre elles sont à sourcer avant
  le PRD (voir 9).
- **Les coûts récurrents commencent dès le premier jour** : hébergement,
  comptes développeur Apple et Google, stockage des photos, envoi de mails, et
  les appels au modèle de langage dès que l'agent sert. S'y ajoutent, plus
  tard, l'abonnement PDP et la commission sur les encaissements. **Aucun de ces
  montants n'est chiffré ici** — c'est un travail de PRD, et plusieurs
  dépendent de contrats à négocier.
- **La colonne « rôles » confirme le besoin de permissions fines.** Le
  technicien doit pouvoir déclencher un encaissement sans voir les marges ni la
  compta ; le client externe accède au même objet « facture » que la secrétaire
  mais avec une vue radicalement différente. Un système à rôles figés tiendra
  mal : c'est la question déjà posée en section 2.
