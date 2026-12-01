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
- **10 utilisateurs** (PO, 2026-12-01). Un ERP pour une équipe de dix
  personnes, pas pour cent : ça allège beaucoup de choix techniques, et
  l'hébergement reste modeste.
- **Une seule société** (PO, 2026-12-01), formulé « pour le moment ».
  Conséquence à trancher au PRD : rattache-t-on dès maintenant les données à
  une société, ou assume-t-on une reprise lourde si une deuxième arrive ? Ce
  choix coûte presque rien au départ et très cher après coup.
- Hébergement : non décidé (voir 8).
- Terrain : **web app + application mobile installable, un seul code iOS +
  Android** — voir 3.10.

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
11. **Société** : mono-société pour le moment → 4

## 8. Questions encore ouvertes

1. **Technologie du socle unique** : React Native / Expo, Flutter, ou la web
   app empaquetée en application installable ? C'est un choix de stack, donc du
   ressort du PRD. Recommandation : rester sur **un seul écosystème** — la web
   app empaquetée, ou React Native si la web app est en React. Un non-développeur
   assisté par l'IA s'en sort beaucoup mieux avec une seule technologie à
   suivre qu'avec deux. → 3.10
2. **Hébergement** : où tournent l'application et les données ? → 4
3. **Multi-société** : à anticiper dans le modèle de données, ou assumer la
   reprise plus tard ? → 4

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
