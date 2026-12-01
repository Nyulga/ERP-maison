# User Stories — ERP maison

> One story = one shippable slice, written to be executed by an agent.
> Id format: `s<number>-<short-slug>` — reused in every pipeline file and in the branch name.

Source de ce découpage : `docs/prd.md` (périmètre de 8 fonctionnalités, 2026-12-01).
Ordre de livraison : les stories `s01` à `s08` amènent la boucle complète jusqu'au devis
envoyé — c'est le plus court chemin vers le signal d'hypothèse. `s09` à `s11` ajoutent le
stock et l'import de tarifs.

**Contrainte transverse à toutes les stories** : chaque donnée créée porte son entreprise
(contrainte PRD « horizon SaaS »), et aucune lecture ne suppose qu'il n'y en a qu'une.
La stack n'est pas encore choisie — `/ztp-architect` passe après la revue de ce découpage,
donc aucune note ci-dessous ne nomme de fichier ni de framework.

---

## Story s01-connexion-equipe — Se connecter à l'ERP
Source: docs/prd.md

**As a** membre du bureau (chef d'entreprise, chargé d'affaire, secrétaire) **I want** me
connecter à l'ERP avec mes identifiants **so that** j'accède aux données de mon entreprise
et à rien d'autre.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un membre enregistré qui saisit son identifiant et son mot de passe correct
  accède à l'application et voit son nom et son rôle.
- [ ] AC2 — Un mot de passe incorrect refuse l'accès, n'ouvre aucune session, et ne dit
  pas si l'identifiant existe.
- [ ] AC3 — Une requête vers une donnée de l'entreprise sans session valide est refusée
  **côté serveur**, et pas seulement masquée dans l'interface.
- [ ] AC4 — Un membre ne peut lire ni écrire aucune donnée rattachée à une autre
  entreprise que la sienne, même en fournissant son identifiant directement.
- [ ] AC5 — La déconnexion invalide la session : réutiliser l'ancienne session est refusé.

### Dependencies
Aucune — première story.

### Agentic notes
**Complexité 4 — le risque est ici le socle de sécurité de tout le produit.** Trois
pièges :
- **Permissions côté serveur, jamais côté interface seule** : c'est une exigence de fond
  du brief. Cacher un bouton n'est pas une permission.
- **Le rattachement à l'entreprise doit exister dès cette story**, même avec une seule
  entreprise en base. Le rajouter après coup imposerait une reprise de tout le modèle de
  données (contrainte PRD). AC4 est le test qui le prouve.
- Les rôles de ce périmètre (chef d'entreprise, chargé d'affaire, secrétaire) ont tous
  accès aux marges. Le rôle est **enregistré et vérifié**, mais aucune restriction fine
  n'est à construire ici : les rôles terrain sont hors périmètre.

La création des comptes est administrative (pas d'inscription en ligne — hors périmètre
PRD). Un mécanisme de création par un administrateur suffit.

---

## Story s02-gerer-clients — Tenir la liste des clients
Source: docs/prd.md

**As a** secrétaire **I want** créer et retrouver une fiche client **so that** un chantier
et un devis puissent être rattachés au bon client.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Créer un client avec ses coordonnées (nom, adresse, e-mail, téléphone) le
  persiste et l'affiche dans la liste.
- [ ] AC2 — Un client sans nom ou sans e-mail est refusé avec une erreur sur le champ
  fautif, et rien n'est enregistré.
- [ ] AC3 — Modifier une fiche client met à jour la liste sans créer de doublon.
- [ ] AC4 — Rechercher par nom retourne les clients correspondants de mon entreprise
  uniquement.

### Dependencies
s01-connexion-equipe

### Agentic notes
L'e-mail est obligatoire : c'est par lui que partira le devis (`s07`). Pas de
segmentation, pas d'historique relationnel, pas de distinction particulier/professionnel
dans ce périmètre — le PRD ne les demande pas.

---

## Story s03-gerer-chantiers — Ouvrir un chantier pour un client
Source: docs/prd.md

**As a** chargé d'affaire **I want** ouvrir un chantier rattaché à un client, avec son
adresse et sa période **so that** je puisse ensuite y chiffrer un devis.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Créer un chantier avec un client, une adresse d'intervention et une période
  le persiste et l'affiche dans la liste des chantiers.
- [ ] AC2 — Un chantier sans client rattaché est refusé, et rien n'est enregistré.
- [ ] AC3 — Une date de fin antérieure à la date de début est refusée avec une erreur
  explicite.
- [ ] AC4 — La fiche d'un chantier affiche son client et permet d'atteindre la fiche de
  ce client.

### Dependencies
s02-gerer-clients

### Agentic notes
Un seul niveau d'objet : pas de phases, pas de lots, pas d'affaire parente — le brief
laissait la question ouverte, le PRD a tranché pour un objet unique. Ni équipe affectée,
ni pointage d'heures, ni rentabilité : hors périmètre.

L'adresse du chantier est distincte de l'adresse du client (un chantier peut être ailleurs
que chez lui).

---

## Story s04-catalogue-produits — Tenir le catalogue de produits
Source: docs/prd.md

**As a** chef d'entreprise **I want** tenir un catalogue de produits avec leurs prix
d'achat et de vente **so that** un devis puisse être chiffré et sa marge calculée.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Créer un produit avec sa référence, sa désignation, son unité, son prix
  d'achat et son prix de vente le persiste et l'affiche dans le catalogue.
- [ ] AC2 — Deux produits ne peuvent pas porter la même référence dans la même
  entreprise : la seconde création est refusée.
- [ ] AC3 — Un prix négatif est refusé avec une erreur sur le champ.
- [ ] AC4 — Le catalogue est consultable et filtrable par référence ou désignation.

### Dependencies
s01-connexion-equipe

### Agentic notes
La référence est l'identifiant métier : c'est sur elle que s'appuiera l'import de tarifs
(`s11`), donc son unicité par entreprise est une contrainte, pas un confort.

Les quantités en stock ne sont **pas** dans cette story : le catalogue dit ce qui existe et
à quel prix, le stock dit combien il y en a (`s09`). Ni numéro de série, ni fournisseur
attitré, ni remise négociée — hors périmètre.

---

## Story s05-ouvrages-types — Paramétrer la bibliothèque d'ouvrages types
Source: docs/prd.md

**As a** chef d'entreprise **I want** paramétrer des ouvrages types — ma nomenclature de
matériel et mes temps de pose pour un chantier courant — **so that** un devis se produise
à partir de mon savoir-faire au lieu d'être recomposé à chaque fois.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Créer un ouvrage type nommé (ex. « PV 6 kW toiture tuiles ») avec une liste de
  produits du catalogue et leurs quantités le persiste et l'affiche dans la bibliothèque.
- [ ] AC2 — Ajouter un temps de pose à l'ouvrage type (en heures) le persiste.
- [ ] AC3 — Un ouvrage type dont une ligne référence un produit absent du catalogue est
  refusé.
- [ ] AC4 — Le taux horaire de main d'œuvre de l'entreprise est paramétrable et affiché
  avec sa valeur courante.
- [ ] AC5 — Dupliquer un ouvrage type crée une copie indépendante : modifier la copie ne
  modifie pas l'original.

### Dependencies
s04-catalogue-produits

### Agentic notes
C'est **la brique qui rend le devis vérifiable et reproductible** (arbitrage 8 du brief,
différenciation du PRD). L'agent IA, plus tard, remplira ces modèles — il ne les inventera
pas.

Deux pièges :
- Un ouvrage type est un **modèle**, pas un devis. Modifier un ouvrage type ne doit jamais
  modifier un devis déjà produit à partir de lui (voir `s06`, AC4).
- Le taux horaire vit au niveau de l'entreprise, pas de l'ouvrage type : un seul taux dans
  ce périmètre, pas de grille par qualification.

---

## Story s06-devis-depuis-ouvrage — Chiffrer un devis depuis un ouvrage type
Source: docs/prd.md

**As a** chargé d'affaire **I want** produire le devis d'un chantier à partir d'un ouvrage
type, puis ajuster les quantités **so that** j'obtienne un chiffrage complet avec sa marge
sans tout ressaisir.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Créer un devis sur un chantier en choisissant un ouvrage type reprend toutes
  ses lignes de matériel, leurs quantités et son temps de pose.
- [ ] AC2 — Le devis affiche le total matériel (quantité × prix de vente), le total main
  d'œuvre (temps de pose × taux horaire), le total HT, la TVA et le total TTC.
- [ ] AC3 — Le devis affiche sa **marge** : total de vente moins total des prix d'achat du
  matériel, en euros et en pourcentage.
- [ ] AC4 — Modifier l'ouvrage type après la création du devis ne change aucun montant du
  devis déjà créé.
- [ ] AC5 — Ajuster la quantité d'une ligne, ajouter une ligne libre ou en supprimer une
  recalcule immédiatement tous les totaux et la marge.
- [ ] AC6 — Un devis créé est à l'état **brouillon**.

### Dependencies
s03-gerer-chantiers, s05-ouvrages-types

### Agentic notes
**Le cœur du produit et de l'hypothèse à vérifier.** Trois pièges :
- **Le devis doit figer ses prix à la création.** Un prix catalogue qui bouge, ou un
  ouvrage type modifié, ne doit pas réécrire un devis existant — AC4 est ce test. Les
  lignes du devis portent leurs propres montants.
- **La marge a besoin du prix d'achat**, qui est donc copié sur la ligne de devis lui
  aussi, et ne sort jamais vers le client (voir `s07`).
- Un **taux de TVA unique paramétrable** suffit : le PRD exclut la TVA multiple et
  l'autoliquidation au titre de la facturation.

Le stock n'intervient pas encore : `s10` ajoutera la confrontation.

---

## Story s07-devis-pdf-mail — Envoyer le devis au client
Source: docs/prd.md

**As a** chargé d'affaire **I want** envoyer le devis au client par mail, en PDF **so that**
il reçoive une proposition présentable sans que je repasse par un autre logiciel.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Générer le PDF d'un devis produit un document contenant l'entreprise, le
  client, le chantier, les lignes de matériel, la main d'œuvre, le total HT, la TVA et le
  total TTC.
- [ ] AC2 — Le PDF ne contient **ni prix d'achat, ni marge**, sur aucune ligne ni dans
  aucun total.
- [ ] AC3 — Envoyer le devis l'expédie à l'e-mail du client avec le PDF joint, et fait
  passer le devis de **brouillon** à **envoyé**, avec la date d'envoi.
- [ ] AC4 — Un échec du service d'envoi laisse le devis en brouillon, affiche l'erreur, et
  n'enregistre aucune date d'envoi.
- [ ] AC5 — Un devis sans aucune ligne ne peut pas être envoyé.

### Dependencies
s06-devis-depuis-ouvrage, s02-gerer-clients

### Agentic notes
**Complexité 4 — seule dépendance externe du périmètre** : un service d'envoi d'e-mails,
avec un coût au volume. Deux conséquences pour l'exécution :
- Le service est **configuré, jamais codé en dur** : ses identifiants vont dans
  l'environnement, pas dans un fichier versionné.
- Les tests ne doivent pas envoyer de vrai e-mail. L'envoi est une frontière à isoler, et
  AC4 (l'échec) doit être testable sans provoquer une vraie panne.

**Le piège le plus coûteux est AC2** : laisser filer un prix d'achat ou une marge dans le
PDF client est une faute commerciale, pas un bug d'affichage. Le document client se
construit à partir d'une vue explicite du devis, pas de l'objet complet.

Une fois cette story livrée, le signal d'hypothèse du PRD devient mesurable : les devis
envoyés depuis l'ERP sont comptables.

---

## Story s08-devis-statuts — Suivre l'issue d'un devis
Source: docs/prd.md

**As a** chef d'entreprise **I want** marquer un devis accepté ou refusé **so that** je
sache où en est mon carnet et ce qui a été gagné.

### Complexity
2

### Acceptance criteria
- [ ] AC1 — Un devis envoyé peut être marqué **accepté** ou **refusé**, avec la date de la
  décision.
- [ ] AC2 — Un devis brouillon ne peut pas être marqué accepté ni refusé.
- [ ] AC3 — La liste des devis est filtrable par état (brouillon, envoyé, accepté, refusé).
- [ ] AC4 — La liste affiche, pour une période donnée, le nombre de devis envoyés et le
  nombre d'acceptés.

### Dependencies
s07-devis-pdf-mail

### Agentic notes
Les états sont ceux du PRD : brouillon → envoyé → accepté ou refusé. Les transitions
interdites doivent être refusées côté serveur (AC2), pas seulement absentes de l'interface.

AC4 sert directement la mesure du critère de succès n°4 du PRD. Aucune relance, aucun
rappel automatique : hors périmètre.

---

## Story s09-stock-et-mouvements — Connaître et mouvementer le stock
Source: docs/prd.md

**As a** chef de chantier **I want** voir les quantités en stock et enregistrer les
entrées et les sorties pour un chantier **so that** le stock reflète la réalité du dépôt.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Chaque produit du catalogue affiche sa quantité en stock, initialisée à zéro.
- [ ] AC2 — Enregistrer une entrée augmente la quantité et crée un mouvement tracé avec
  son auteur, sa date et sa quantité.
- [ ] AC3 — Enregistrer une sortie pour un chantier diminue la quantité et crée un
  mouvement tracé avec son auteur, sa date, sa quantité et le chantier concerné.
- [ ] AC4 — Une sortie supérieure à la quantité disponible est refusée, et aucun mouvement
  n'est créé.
- [ ] AC5 — L'historique des mouvements d'un produit est consultable, du plus récent au
  plus ancien.

### Dependencies
s04-catalogue-produits, s03-gerer-chantiers

### Agentic notes
La saisie est **manuelle** : le scan de code-barres est hors périmètre (PRD). Un seul
dépôt, pas de stock camion, pas d'inventaire, pas de numéro de série, pas de seuil de
réapprovisionnement.

Piège : la quantité en stock ne doit jamais être une valeur saisie à deux endroits. Elle
se déduit des mouvements, ou elle est maintenue de façon strictement cohérente avec eux —
AC4 et AC5 testent cette cohérence.

---

## Story s10-devis-confronte-stock — Confronter le devis au stock
Source: docs/prd.md

**As a** chargé d'affaire **I want** voir, sur mon devis, ce que j'ai déjà en stock et ce
qu'il faudra acheter **so that** je chiffre et je m'organise en connaissant mon dépôt.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Chaque ligne de matériel d'un devis indique la quantité disponible en stock et
  la quantité manquante.
- [ ] AC2 — Le devis affiche la liste des produits manquants, avec les quantités à acheter.
- [ ] AC3 — Un devis dont tout le matériel est en stock n'affiche aucun manquant.
- [ ] AC4 — Une sortie de stock enregistrée entre-temps (`s09`) met à jour les quantités
  disponibles affichées sur le devis.
- [ ] AC5 — La confrontation au stock ne modifie **aucun** montant du devis.

### Dependencies
s06-devis-depuis-ouvrage, s09-stock-et-mouvements

### Agentic notes
C'est la seconde moitié de l'hypothèse du PRD : « depuis la bibliothèque d'ouvrages types
**et le stock** ».

Piège principal, et c'est AC5 : la disponibilité est une **information**, pas un prix. Elle
ne touche ni les totaux ni la marge figés en `s06`.

Pas de réservation de stock par le devis dans ce périmètre : le brief la demandait, le PRD
ne l'a pas retenue — une story ultérieure, pas un ajout silencieux ici.

---

## Story s11-import-tarifs — Importer un fichier de tarifs fournisseur
Source: docs/prd.md

**As a** chef d'entreprise **I want** déposer le fichier de tarifs de mon fournisseur
**so that** mes prix d'achat se mettent à jour sans les retaper un par un.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Déposer un fichier CSV valide met à jour le prix d'achat des produits dont la
  référence existe déjà au catalogue.
- [ ] AC2 — Les références absentes du catalogue sont créées en produits, avec leur prix
  d'achat.
- [ ] AC3 — Une ligne illisible (référence vide, prix non numérique) est rejetée sans
  interrompre l'import des autres lignes.
- [ ] AC4 — L'import affiche un rapport : lignes mises à jour, lignes créées, lignes
  rejetées avec leur motif.
- [ ] AC5 — Un fichier entièrement illisible ne modifie aucun prix du catalogue.
- [ ] AC6 — Les prix de vente existants ne sont **jamais** écrasés par l'import.

### Dependencies
s04-catalogue-produits

### Agentic notes
**Aucune dépendance externe** : la story accepte un fichier, quelle qu'en soit l'origine —
y compris un fichier monté à la main. C'est ce qui la rend constructible alors que
l'accès aux catalogues des distributeurs n'est pas confirmé (section 9 du brief).

Deux pièges :
- **AC6** : un tarif fournisseur ne contient que des prix d'achat. Écraser un prix de
  vente avec un prix d'achat détruirait la marge de tout le catalogue, silencieusement.
- **AC5** : un import partiel qui laisse le catalogue à moitié mis à jour est pire que pas
  d'import. L'opération est atomique, ou elle rend compte précisément de ce qu'elle a
  modifié.

La correspondance se fait sur la **référence produit** (`s04`, AC2). Le format attendu
(colonnes, séparateur, encodage) est à définir au moment du design : rester sur un format
générique décrit à l'utilisateur, pas sur le format d'un distributeur particulier.
