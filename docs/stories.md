# User Stories — ERP maison

> One story = one shippable slice, written to be executed by an agent.
> Id format: `s<number>-<short-slug>` — reused in every pipeline file and in the branch name.

Source de ce découpage : `docs/prd.md` **révision 3** (périmètre de 10 fonctionnalités,
2026-12-01).

Ordre de livraison, et il est voulu :

- `s01`, puis `s16`, puis `s02` → `s08` amènent la boucle complète **jusqu'au devis
  envoyé**. C'est le plus court chemin vers le signal d'hypothèse du PRD : `s07` rend les
  devis envoyés *existants*, `s08` les rend *comptés*, donc le signal devient mesurable
  à `s08`.
- `s09` → `s11` ajoutent le stock et l'import de tarifs : ils enrichissent une boucle qui
  tourne déjà.
- `s12` → `s13` ouvrent le serveur MCP, quand il y a enfin des données à exposer.
- `s14` → `s15` encaissent le devis accepté.
- Ajout de l'intention `i001-champs-fiche-client` : `s19` se livre **avant `s12`** (l'agent
  lit la fiche typée), `s20` après `s19`, `s21` après `s07` et `s19`.

`s16` est **écrite en fin de fichier mais livrée en deuxième** : elle est née de la revue
du découpage, donc elle prend le prochain numéro libre plutôt que de décaler quinze ids
déjà posés. Elle ne dépend que de `s01`, et sans elle l'entreprise reste à un seul compte.

19 stories (`s17` et `s18` sont des tickets de correction, pas des stories), **aucune notée
5**. Distribution : trois notées 2 (`s02`, `s03`, `s04`), huit notées 3 (`s05`, `s06`, `s08`,
`s09`, `s10`, `s11`, `s19`, `s21`), huit notées 4 (`s01`, `s07`, `s12`, `s13`, `s14`, `s15`,
`s16`, `s20`). Chaque note suit le signal de l'échelle du PRD — 2 formulaire,
persistance, liste · 3 logique métier, plusieurs états · 4 intégrations, paiement, rôles —
et aucune n'a été ajustée pour arranger un chiffrage.

**Rôles et acteurs** : le tableau *Target users* du PRD est **descriptif** — il dit qui
fait quoi d'habitude, pas qui en a le droit. Aucune action de bureau n'est restreinte par
rôle dans ce périmètre, à **une exception près** : l'administration — créer un membre,
changer un rôle, désactiver un membre, fixer les réglages de l'entreprise — appartient au
chef d'entreprise
seul, et c'est `s16` qui la porte. L'acteur nommé dans chaque story est donc l'utilisateur
typique, pas une permission.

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
- [ ] AC6 — Après installation, l'entreprise existe avec un compte de chef d'entreprise et
  ses deux réglages — taux horaire de main d'œuvre et taux de TVA — ont une valeur par
  défaut, affichée dans l'application.
- [ ] AC7 — Après 5 échecs de connexion sur un même identifiant, les essais suivants sont
  refusés pendant 15 minutes, avec le même message qu'un échec ordinaire, que
  l'identifiant existe ou non. *(Ajouté par le PO le 2026-12-11 : règle
  `securite/sessions-et-jetons`, manque noté par l'ADR 006.)*

### Dependencies
Aucune — première story.

### Agentic notes
**Complexité 4 — le risque est ici le socle de sécurité de tout le produit.** Trois
pièges :
- **Permissions côté serveur, jamais côté interface seule** : exigence du PRD, qui note
  la feature 4 pour cette raison. Cacher un bouton n'est pas une permission.
- **Le rattachement à l'entreprise doit exister dès cette story**, même avec une seule
  entreprise en base. Le rajouter après coup imposerait une reprise de tout le modèle de
  données (contrainte PRD « horizon SaaS »). AC4 est le test qui le prouve.
- **Le rôle est enregistré et vérifié, mais il ne restreint rien ici.** Les trois rôles de
  bureau accèdent tous aux marges. La seule frontière réelle du périmètre est
  l'**administration**, et elle est livrée par `s16` — pas ici. Aucune restriction fine à
  construire : les rôles terrain sont hors périmètre.

**Ce qui est créé à l'installation, et pas par l'interface** : la première entreprise, son
premier compte (un chef d'entreprise), et les deux réglages d'entreprise — taux horaire de
main d'œuvre et taux de TVA — avec une valeur par défaut. `s06` consomme ces valeurs ;
`s16` donne les écrans pour les changer. Pas d'inscription en ligne (hors périmètre PRD).

Cette story livre l'**accès** et rien d'autre : l'administration des membres et des
réglages est une tranche séparée (`s16`), parce qu'elle a sa propre valeur et ses propres
tests.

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
Un seul niveau d'objet : pas de phases, pas de lots, pas d'affaire parente — le PRD
tranche pour un objet unique. Ni équipe affectée, ni pointage d'heures, ni rentabilité :
hors périmètre.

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
- [ ] AC5 — Modifier le prix de vente ou le prix d'achat d'un produit est persisté et
  visible au catalogue.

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
- [ ] AC4 — Dupliquer un ouvrage type crée une copie indépendante : modifier la copie ne
  modifie pas l'original.
- [ ] AC5 — Modifier un ouvrage type — ajouter une ligne, en retirer une, changer une
  quantité ou le temps de pose — est persisté.

### Dependencies
s04-catalogue-produits

### Agentic notes
C'est **la brique qui rend le devis vérifiable et reproductible** — c'est la
différenciation revendiquée par le PRD. L'agent, plus tard, remplira ces modèles ; il ne
les inventera pas.

Un piège : un ouvrage type est un **modèle**, pas un devis. Modifier un ouvrage type ne
doit jamais modifier un devis déjà produit à partir de lui (voir `s06`, AC4).

Le taux horaire de main d'œuvre n'est **pas** ici : c'est un réglage de l'entreprise. Sa
valeur par défaut existe dès l'installation (`s01`, AC6), elle devient modifiable en `s16`
(AC4), et c'est `s06` qui la consomme.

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
- [ ] AC3 — Le devis affiche sa **marge** : total HT (matériel + main d'œuvre) moins le
  coût d'achat du matériel (quantité × prix d'achat, lignes libres comprises), en euros et
  en **pourcentage du total HT** (taux de marque). Une ligne libre porte un prix d'achat
  saisi, **0 € par défaut**. Exemple : total HT 1 000 €, coût d'achat 600 € → marge
  400 €, soit 40 %.
- [ ] AC4 — Modifier l'ouvrage type après la création du devis ne change aucun montant du
  devis déjà créé.
- [ ] AC5 — Ajuster la quantité d'une ligne, ajouter une ligne libre ou en supprimer une
  recalcule immédiatement tous les totaux et la marge.
- [ ] AC6 — Un devis créé est à l'état **brouillon**.
- [ ] AC7 — Après la création d'un devis, modifier le prix d'achat ou de vente d'un produit
  du catalogue, le taux horaire de main d'œuvre ou le taux de TVA de l'entreprise ne change
  **aucun** montant ni la marge de ce devis.

### Dependencies
s03-gerer-chantiers, s05-ouvrages-types, s16-administration-equipe (AC7 modifie le taux
horaire et la TVA)

### Agentic notes
**Le cœur du produit et de l'hypothèse à vérifier.** Trois pièges :
- **Le devis doit figer ses prix à la création.** Un prix catalogue qui bouge, ou un
  ouvrage type modifié, ne doit pas réécrire un devis existant — AC4 (ouvrage type) et
  AC7 (catalogue, taux horaire, TVA) sont ces tests ; l'import de tarifs a le sien
  (`s11`, AC8). Les lignes du devis portent leurs propres montants.
- **La marge a besoin du prix d'achat**, qui est donc copié sur la ligne de devis lui
  aussi, et ne sort jamais vers le client (voir `s07`).
- **Le taux horaire et le taux de TVA viennent des réglages de l'entreprise** : ils ne se
  saisissent pas dans le devis. Leurs valeurs existent dès l'installation (`s01`) et
  deviennent modifiables en `s16`. Un seul taux de TVA — le PRD exclut la TVA multiple et
  l'autoliquidation au titre de la facturation.
- La **ligne libre** d'AC5 est explicitement au périmètre (feature devis du PRD) : un
  chantier réel comporte toujours une fourniture ou une prestation qui n'est pas dans
  l'ouvrage type.
- **Un produit sans prix de vente ne doit pas passer inaperçu.** Les produits créés par
  l'import de tarifs arrivent avec leur seul prix d'achat (`s11`, AC7) : une ligne de devis
  qui en contient sortirait à 0 € avec une marge négative. La marge affichée par AC3 est le
  garde-fou — elle doit rendre le problème visible, pas le lisser.

Le stock n'intervient pas encore : `s10` ajoutera la confrontation.

---

## Story s07-devis-pdf-mail — Envoyer le devis au client
Source: docs/prd.md

**As a** chef d'entreprise **I want** envoyer le devis au client par mail, en PDF
**so that** il reçoive une proposition présentable sans que je repasse par un autre
logiciel.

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
**Complexité 4 — première des deux dépendances externes du périmètre** : un service
d'envoi d'e-mails, avec un coût au volume. La seconde est le prestataire de paiement
(`s14`). Deux conséquences pour l'exécution :
- Le service est **configuré, jamais codé en dur** : ses identifiants vont dans
  l'environnement, pas dans un fichier versionné.
- Les tests ne doivent pas envoyer de vrai e-mail. L'envoi est une frontière à isoler, et
  AC4 (l'échec) doit être testable sans provoquer une vraie panne.

**Le piège le plus coûteux est AC2** : laisser filer un prix d'achat ou une marge dans le
PDF client est une faute commerciale, pas un bug d'affichage. Le document client se
construit à partir d'une vue explicite du devis, pas de l'objet complet.

Une fois cette story livrée, les devis envoyés depuis l'ERP **existent** — mais ils ne sont
pas encore comptés. L'instrument de mesure du signal d'hypothèse du PRD est `s08` AC4 : le
signal ne devient mesurable qu'avec elle.

---

## Story s08-devis-statuts — Suivre l'issue d'un devis
Source: docs/prd.md

**As a** chef d'entreprise **I want** marquer un devis accepté ou refusé **so that** je
sache où en est mon carnet et ce qui a été gagné.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Un devis envoyé peut être marqué **accepté** ou **refusé**, avec la date de la
  décision.
- [ ] AC2 — Un devis brouillon ne peut pas être marqué accepté ni refusé.
- [ ] AC3 — La liste des devis est filtrable par état (brouillon, envoyé, accepté, refusé).
- [ ] AC4 — La liste affiche, pour une période donnée, le nombre de devis envoyés (comptés
  à leur date d'envoi) et le nombre d'acceptés (comptés à leur date d'acceptation).

### Dependencies
s07-devis-pdf-mail

### Agentic notes
**Complexité 3 — logique métier et plusieurs états.** Ce n'est pas un formulaire avec sa
liste : quatre états, une transition interdite à refuser côté serveur (AC2) et un comptage
agrégé sur une période (AC4). C'est le signal de la note 3 de l'échelle, pas celui de la
note 2 — et il ne dépend pas de ce que la story coûte.

Les états sont ceux du PRD : brouillon → envoyé → accepté ou refusé. Les transitions
interdites doivent être refusées côté serveur (AC2), pas seulement absentes de l'interface.

**AC4 existe pour une raison précise, et c'est la seule** : sans ce comptage, le signal
d'hypothèse du PRD — 8 devis sur 10 envoyés depuis l'ERP — n'est pas mesurable. Ce n'est
pas un tableau de bord, c'est l'instrument de mesure du critère de succès n°4. Aucune
relance, aucun rappel automatique, aucune autre statistique : hors périmètre.

---

## Story s09-stock-et-mouvements — Connaître et mouvementer le stock
Source: docs/prd.md

**As a** chef d'entreprise **I want** voir les quantités en stock et enregistrer les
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
**L'acteur est un rôle de bureau, pas un rôle terrain.** Le PRD ne sert que le bureau :
chef de chantier, technicien et ouvrier sont hors périmètre et n'ont aucun compte (voir
`s01`). Le mouvement de stock est donc **enregistré par le bureau pour le compte d'un
chantier** — la saisie par le terrain arrive avec l'application mobile, hors périmètre.
Ne créer aucun rôle terrain ici.

La saisie est **manuelle** : le scan de code-barres est hors périmètre (PRD). Une
**entrée** est une saisie libre de quantité, sans lien avec une commande fournisseur : les
commandes et la réception en stock sont hors périmètre (PRD). Un seul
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

Les « quantités à acheter » d'AC2 sont un **affichage**, pas le début d'une commande
fournisseur : les commandes sont hors périmètre (PRD).

Pas de réservation de stock par le devis : le PRD l'exclut explicitement de son périmètre.
Ce sera une story ultérieure, pas un ajout silencieux ici.

---

## Story s11-import-tarifs — Importer un fichier de tarifs fournisseur
Source: docs/prd.md

**As a** chef d'entreprise **I want** déposer le fichier de tarifs de mon fournisseur
**so that** mes prix d'achat se mettent à jour sans les retaper un par un.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Déposer un fichier **CSV** valide met à jour le prix d'achat des produits dont
  la référence existe déjà au catalogue.
- [ ] AC2 — Les références absentes du catalogue sont créées en produits, avec leur prix
  d'achat.
- [ ] AC3 — Une ligne illisible (référence vide, prix non numérique) est rejetée sans
  interrompre l'import des autres lignes.
- [ ] AC4 — L'import affiche un rapport : lignes mises à jour, lignes créées, lignes
  rejetées avec leur motif.
- [ ] AC5 — Un fichier entièrement illisible ne modifie aucun prix du catalogue.
- [ ] AC6 — Les prix de vente existants ne sont **jamais** écrasés par l'import.
- [ ] AC7 — Un produit créé par l'import n'a pas de prix de vente : il est compté comme
  **incomplet** dans le rapport d'import, et il est signalé comme tel au catalogue.
- [ ] AC8 — Un import qui met à jour des prix d'achat ne change **aucun** montant ni la
  marge d'un devis déjà créé.

### Dependencies
s04-catalogue-produits, s06-devis-depuis-ouvrage (AC8 vérifie un devis déjà créé)

### Agentic notes
**Aucune dépendance externe** : la story accepte un fichier, quelle qu'en soit l'origine —
y compris un fichier monté à la main. C'est ce qui la rend constructible alors que
l'accès aux catalogues des distributeurs n'est pas confirmé — le PRD l'inscrit dans ses
contraintes.

**Le piège d'AC7, et c'est le plus coûteux de cette story** : un tarif fournisseur ne
contient que des prix d'achat. Un produit créé par import entre donc au catalogue **sans
prix de vente**, et rien ne l'empêche d'être ajouté à un ouvrage type puis à un devis : la
ligne sortirait à 0 €, avec une marge négative, en silence, jusque chez le client. Le PRD
assume que les prix de vente sont saisis à la main — c'est donc à l'import de rendre ces
produits visiblement incomplets, pas au devis de deviner.

**Le format est le CSV, et lui seul.** Aucun classeur Excel n'est lu dans ce périmètre :
le PRD l'exclut explicitement. Un tarif reçu en `.xlsx` s'exporte en CSV en deux clics, et
le produit n'embarque pas de lecteur de classeur pour autant. Si ce choix devait changer,
c'est une décision de périmètre, pas un détail d'implémentation.

Deux pièges :
- **AC6** : un tarif fournisseur ne contient que des prix d'achat. Écraser un prix de
  vente avec un prix d'achat détruirait la marge de tout le catalogue, silencieusement.
- **AC5** : un import partiel qui laisse le catalogue à moitié mis à jour est pire que pas
  d'import. L'opération est atomique, ou elle rend compte précisément de ce qu'elle a
  modifié.

La correspondance se fait sur la **référence produit** (`s04`, AC2). Le format attendu
(colonnes, séparateur, encodage) est à définir au moment du design : rester sur un format
générique décrit à l'utilisateur, pas sur le format d'un distributeur particulier.

---

## Story s12-mcp-lecture-domaine — Brancher son agent sur l'ERP, en lecture
Source: docs/prd.md

**As a** chef d'entreprise **I want** brancher mon propre agent sur l'ERP via un serveur
MCP **so that** je puisse l'interroger sur mes chantiers, mon stock et mes devis sans
ouvrir l'application.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un agent muni d'un jeton valide obtient la liste des chantiers, des clients,
  des produits du catalogue, **des quantités en stock**, des ouvrages types et des devis
  de l'entreprise du jeton.
- [ ] AC2 — Une requête sans jeton, ou avec un jeton inconnu, est refusée sans révéler
  aucune donnée.
- [ ] AC3 — Un jeton révoqué par son propriétaire est refusé dès la requête suivante.
- [ ] AC4 — Un jeton ne donne accès à **aucune** donnée d'une autre entreprise que celle
  de l'utilisateur qui l'a émis.
- [ ] AC5 — Chaque requête de l'agent est tracée : date, utilisateur porteur du jeton,
  outil appelé, et l'enregistrement est consultable.
- [ ] AC6 — Les outils exposés par cette story sont **sans effet de bord** : après une
  série d'appels de lecture, l'état des données de l'entreprise est inchangé.
- [ ] AC7 — Un utilisateur crée un jeton depuis l'application, sa valeur ne lui est
  montrée **qu'une seule fois**, et il peut le révoquer depuis la liste de ses jetons.
- [ ] AC8 — Le serveur MCP n'expose **aucun outil d'administration** : ni création de
  membre, ni changement de rôle, ni modification des réglages de l'entreprise.
- [ ] AC9 — Le jeton d'un membre désactivé (`s16`, AC6) est refusé dès la requête suivante,
  sans révéler aucune donnée.
- [ ] AC10 — Pour chaque client, l'agent obtient son type (particulier, entreprise, organisme
  public ou « à préciser ») et, s'ils sont renseignés, sa raison sociale, son SIRET et son
  numéro de TVA — les mêmes valeurs que la fiche de l'application (ajout de l'intention
  `i001-champs-fiche-client`, `s19`).

### Dependencies
s05-ouvrages-types, s06-devis-depuis-ouvrage, s09-stock-et-mouvements,
s16-administration-equipe (AC9 s'appuie sur la désactivation d'un membre),
s19-fiche-client-typee (AC10 lit la fiche typée)

### Agentic notes
**Complexité 4 — le risque est une porte d'entrée sur toutes les données de
l'entreprise.** L'agent s'exécute **hors** de l'ERP, dans l'application cliente de
l'utilisateur : on ne contrôle ni son code, ni ce qu'il fait des données lues. Trois
conséquences non négociables, et ce sont AC2 à AC5 qui les testent :

- Le jeton **porte le périmètre de l'utilisateur** qui l'a émis — jamais un accès global.
- Le jeton est **révocable**, et la révocation est immédiate. Désactiver un membre
  (`s16`) coupe aussi ses jetons (AC9) : un collaborateur parti ne garde pas l'accès par
  son agent.
- Chaque appel est **tracé**, sans quoi un incident est inexplicable après coup.

Cette story est en **lecture seule** : aucune écriture, pour que la surface de risque soit
franchie une seule fois et mesurée. L'écriture est `s13`.

Les données exposées sont celles qui existent déjà : ne rien inventer, ne rien agréger de
nouveau.

---

## Story s13-mcp-ecriture-devis — Laisser son agent préparer un chantier et un devis
Source: docs/prd.md

**As a** chef d'entreprise **I want** que mon agent crée un chantier et prépare un devis
brouillon depuis un ouvrage type **so that** je décrive mon chantier en langage naturel et
que je n'aie plus qu'à relire.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un agent muni d'un jeton valide crée un chantier rattaché à un client
  existant, et le chantier apparaît dans l'application.
- [ ] AC2 — Un agent crée un devis **brouillon** sur ce chantier depuis un ouvrage type,
  et le devis apparaît dans l'application avec ses lignes et ses totaux.
- [ ] AC3 — Un agent ne peut **pas** envoyer un devis au client, ni le marquer accepté ou
  refusé : ces appels sont refusés.
- [ ] AC4 — Un agent ne peut pas modifier un devis déjà envoyé.
- [ ] AC5 — Toute écriture faite par un agent est tracée et identifiée comme telle dans
  l'application, distinctement d'une saisie humaine.
- [ ] AC6 — Une écriture refusée pour cause de droits ne laisse aucune donnée partielle.
- [ ] AC7 — Les **seuls** outils d'écriture exposés sont la création d'un chantier et la
  préparation d'un devis brouillon : créer un client, un produit, un ouvrage type ou un
  mouvement de stock n'est pas possible par l'agent.

### Dependencies
s12-mcp-lecture-domaine, s08-devis-statuts

### Agentic notes
**Complexité 4 — le risque est qu'une décision d'IA parte chez un client.** Le PRD ne
confie à l'agent qu'un chantier et un devis **brouillon** (feature 8, critère de succès 5) :
l'agent prépare, un humain relit et envoie.

**La surface d'écriture est volontairement étroite** (AC7), et c'est une décision de
périmètre, pas un oubli : le PRD n'ouvre l'écriture que sur le chemin de son critère de
succès 5 — un chantier et un devis brouillon. L'agent lit les six domaines (`s12`), il
n'écrit que sur deux. Ouvrir l'écriture sur les clients, le catalogue, les ouvrages types
ou le stock multiplierait la surface d'erreur d'un agent non relu, pour un gain que le PRD
ne réclame pas : son critère de succès 5 ne confie à l'agent qu'un devis **brouillon**, et
AC3 est le test qui l'impose — l'envoi, l'acceptation et l'encaissement restent des gestes
humains.

Deux pièges :
- **Un devis produit par un agent doit être reconnaissable** (AC5). Sans ça, personne ne
  sait plus ce qui a été relu et ce qui ne l'a pas été.
- **Rien de partiel** (AC6) : un chantier créé sans son devis, ou un devis à moitié
  constitué, laisse l'utilisateur devant un objet incohérent qu'il n'a pas demandé.

Une fois cette story livrée, le critère de succès n°5 du PRD devient vérifiable : le
scénario cible s'exécute de bout en bout depuis l'agent du client.

---

## Story s14-lien-paiement-envoye — Envoyer un lien de paiement au client
Source: docs/prd.md

**As a** secrétaire **I want** envoyer au client un lien de paiement pour un devis accepté
**so that** il puisse payer tout de suite, sans attendre un virement.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Un devis **accepté** permet de générer un lien de paiement du montant du total
  TTC du devis, et pas d'un autre montant.
- [ ] AC2 — Le lien est envoyé au client par mail, et la **date d'envoi du lien de
  paiement** est enregistrée sur le devis, sans modifier la date d'envoi du devis lui-même
  (`s07` AC3), qui sert le comptage de `s08` AC4.
- [ ] AC3 — Un devis brouillon, envoyé ou refusé ne permet pas de générer un lien de
  paiement.
- [ ] AC4 — Un échec du prestataire de paiement n'enregistre aucun lien sur le devis et
  affiche l'erreur.
- [ ] AC5 — Générer un second lien sur le même devis invalide le premier, pour qu'un client
  ne puisse pas payer deux fois.

### Dependencies
s07-devis-pdf-mail, s08-devis-statuts

### Agentic notes
**Complexité 4 — un paiement, deuxième intégration externe du périmètre.** Le risque n'est
pas technique, il est comptable : un montant erroné ou un double encaissement se répare
auprès d'un client, pas dans le code.

Trois pièges :
- **Le montant ne se saisit jamais à la main** (AC1) : il est dérivé du devis. Un champ
  libre serait une faute.
- **AC5** : deux liens vivants sur le même devis, c'est un double paiement possible.
- Les identifiants du prestataire vont dans l'environnement, **jamais dans un fichier
  versionné**. Les tests ne déclenchent aucun appel réel.

Limite assumée du périmètre, à ne pas tenter de corriger ici : l'encaissement porte sur un
**devis accepté**, pas sur une facture — la facturation est hors périmètre, et le
rapprochement avec la facture émise ailleurs reste manuel (voir les contraintes du PRD).

---

## Story s15-paiement-encaisse — Constater le paiement d'un devis
Source: docs/prd.md

**As a** chef d'entreprise **I want** que le devis passe à payé dès que le client a réglé
**so that** je sache ce qui est encaissé sans aller vérifier ailleurs.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — La notification de paiement du prestataire fait passer le devis à **payé**,
  avec le montant reçu et la date.
- [ ] AC2 — Une notification dont la signature est invalide est rejetée et ne change aucun
  état.
- [ ] AC3 — La même notification reçue deux fois ne produit qu'un seul encaissement.
- [ ] AC4 — Une notification dont le montant diffère du total du devis est enregistrée mais
  ne marque pas le devis payé : elle est signalée comme à vérifier.
- [ ] AC5 — Un devis déjà payé ne permet pas de générer un nouveau lien de paiement.
- [ ] AC6 — Un devis payé reste retrouvable dans la liste des devis : **payé** est un
  état du filtre de `s08` AC3, au même titre que brouillon, envoyé, accepté et refusé.

### Dependencies
s14-lien-paiement-envoye

### Agentic notes
**Complexité 4 — le risque est de croire un message qu'on n'a pas vérifié.** Cette story
expose un point d'entrée que n'importe qui sur Internet peut appeler. AC2 et AC3 ne sont
pas du confort :

- **Signature vérifiée** (AC2) : sans elle, marquer un devis payé ne demande qu'une requête
  bien formée envoyée par un inconnu.
- **Idempotence** (AC3) : les prestataires de paiement **rejouent** leurs notifications.
  Sans protection, un même paiement est compté plusieurs fois.
- **Ne jamais ajuster un montant en silence** (AC4) : un écart se signale à un humain.

Une fois cette story livrée, le critère de succès n°6 du PRD devient vérifiable.

---

## Story s16-administration-equipe — Administrer l'équipe et les réglages
Source: docs/prd.md

**As a** chef d'entreprise **I want** créer les comptes de mon équipe avec leur rôle et
fixer les réglages de l'entreprise **so that** mes collaborateurs travaillent dans l'ERP
et que mes devis soient chiffrés à mes taux.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Le chef d'entreprise crée un membre en lui attribuant un rôle — chef
  d'entreprise, chargé d'affaire ou secrétaire — et ce membre peut ensuite se connecter.
- [ ] AC2 — Un chargé d'affaire ou une secrétaire qui tente de créer un membre ou de
  modifier le rôle d'un membre est refusé **côté serveur**.
- [ ] AC3 — Le chef d'entreprise modifie le rôle d'un membre, et le nouveau rôle
  s'applique dès la requête suivante de ce membre.
- [ ] AC4 — Le chef d'entreprise modifie le taux horaire de main d'œuvre et le taux de
  TVA de l'entreprise, et leurs valeurs courantes sont affichées.
- [ ] AC5 — Un chargé d'affaire ou une secrétaire qui tente de modifier un réglage de
  l'entreprise est refusé **côté serveur**.
- [ ] AC6 — Désactiver un membre l'empêche de se connecter, sans supprimer le membre ni
  aucune des données qu'il a créées.
- [ ] AC7 — Le dernier chef d'entreprise actif ne peut ni se désactiver, ni se retirer son
  propre rôle : l'opération est refusée côté serveur.
- [ ] AC8 — La session déjà ouverte d'un membre désactivé est refusée dès sa requête
  suivante, côté serveur.
- [ ] AC9 — Un chargé d'affaire ou une secrétaire qui tente de désactiver un membre — y
  compris le seul chef d'entreprise actif — est refusé **côté serveur**, et le membre reste
  actif.

### Dependencies
s01-connexion-equipe

### Agentic notes
**Complexité 4 — le risque est celui de toute frontière de rôle : elle doit tenir côté
serveur.** C'est la **seule** permission par rôle du périmètre, donc la seule chose qui
rend les rôles de `s01` vérifiables. AC2, AC5 et AC9 sont les tests qui comptent : un écran
masqué n'est pas une permission, et un chargé d'affaire qui appelle directement
l'opération doit être refusé.

**Le mot de passe initial est fixé par le chef d'entreprise à la création du membre, et
communiqué hors de l'ERP.** Aucune invitation par mail : `s16` est livrée en deuxième,
avant `s07`, donc le service d'envoi d'e-mails n'existe pas encore. Lier cette story à lui
casserait l'ordre de livraison.

Trois pièges :
- **Ne pas casser l'historique** (AC6) : un membre qui quitte l'entreprise est désactivé,
  jamais supprimé. Ses devis et ses mouvements de stock restent attribués. Une suppression
  casserait des devis déjà envoyés au client. La désactivation est inscrite à la feature 1
  du PRD depuis sa **révision 3**. Elle coupe la session déjà ouverte (AC8), pas seulement
  la prochaine connexion, et aussi l'accès MCP du membre (`s12`, AC9).
- **Le dernier chef d'entreprise actif est protégé** (AC7) : sans ce garde-fou, une
  entreprise peut se retrouver sans personne pour créer un membre ou changer un réglage,
  et plus aucun chemin dans le produit pour en sortir. Comme AC6, cette règle est inscrite
  à la feature 1 du PRD depuis sa **révision 3**.
- **Les réglages existent déjà** à l'installation, avec une valeur par défaut (`s01`,
  AC6). Cette story livre les écrans pour les changer, pas leur création.

Changer le taux horaire ou la TVA ne doit **jamais** modifier un devis déjà créé : les
devis figent leurs montants à la création, et c'est `s06` AC7 qui le teste. C'est le même
invariant, vu de l'autre côté.

Livrée en deuxième malgré son numéro : sans elle, l'entreprise reste au compte unique créé
à l'installation.

---

# Ajout — intention `i001-champs-fiche-client` (2026-12-12)

Trois stories, ajoutées à la suite sans toucher aux seize premières. Ordre : `s19` (la fiche
typée, la base de tout) → `s20` (le remplissage depuis l'annuaire) ; `s21` attend `s07` (le PDF
du devis) en plus de `s19`. Le périmètre de l'intention exclut tout export vers un outil
comptable (Pennylane ou autre) : aucune de ces stories n'en livre.

---
## Story s19-fiche-client-typee — Préciser le type et l'identité légale d'un client
Source: docs/intents/i001-champs-fiche-client.md

**As a** secrétaire **I want** indiquer si un client est un particulier, une entreprise ou un
organisme public, avec son identité légale **so that** un devis soit adressé au bon nom légal
et que ces informations soient reprises plus tard sans ressaisie.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Créer un client « particulier » avec les seuls champs actuels (nom, e-mail,
  téléphone, adresse) l'enregistre ; aucun champ d'entreprise n'est demandé ni enregistré.
- [ ] AC2 — Créer un client « entreprise » ou « organisme public » sans SIRET ou sans raison
  sociale est refusé, avec une erreur sur le champ manquant, et rien n'est enregistré.
- [ ] AC3 — Un SIRET qui n'a pas 14 chiffres, ou dont la clé de contrôle est fausse, est refusé
  avec une erreur sur le champ — sauf un établissement de La Poste (SIREN 356 000 000), accepté
  selon la règle d'exception confirmée en recherche ; un SIRET valide saisi avec des espaces est
  enregistré sans eux.
- [ ] AC4 — Un numéro de TVA intracommunautaire mal formé (sans préfixe de pays de deux lettres,
  ou de longueur impossible) est refusé avec une erreur sur le champ ; un numéro français dont la
  clé ne correspond pas au SIREN du client est refusé de même ; un numéro étranger bien formé et
  un champ vide sont acceptés.
- [ ] AC5 — Forme juridique, adresse de facturation et contact (nom, fonction) sont
  facultatifs ; renseignés, ils sont relus à l'identique sur la fiche.
- [ ] AC6 — Un client enregistré avant cette story apparaît avec le type « à préciser », reste
  modifiable, et la liste le signale comme « à compléter ».
- [ ] AC7 — La recherche retrouve un client par sa raison sociale ou par son SIRET complet, en
  plus de son nom, et seulement parmi les clients de l'entreprise de la session.

### Dependencies
s02-gerer-clients

### Agentic notes
Évolution de la fiche de `s02` : l'e-mail reste obligatoire et unique par entreprise pour les
trois types (règle 9 de la stratégie de tests, déjà prouvée — ne pas la retester). La
distinction particulier / professionnel, écartée de `s02`, entre ici par décision du PO
(intention, « Scope decisions »).

- **Migration additive** (commit séparé) : nouvelles colonnes facultatives, un type dont la
  valeur des lignes existantes est « à préciser ». À la création, l'écran ne propose que les
  trois vrais types ; « à préciser » ne sert qu'aux fiches anciennes.
- **SIRET** : 14 chiffres, clé de Luhn. Piège connu : les établissements de La Poste (SIREN
  356 000 000) ne respectent pas la clé — à vérifier en recherche et à traiter explicitement.
- **TVA française** : `FR` + clé à 2 chiffres + SIREN ; clé = (12 + 3 × (SIREN mod 97)) mod 97.
  À confirmer en recherche ; un numéro étranger n'est pas contrôlé au-delà de sa forme.
- **Écran** : écran dérivé du gabarit Formulaire ; les champs d'entreprise n'apparaissent que
  pour les types concernés. Un composant de choix absent du design system (boutons radio,
  liste déroulante) est un écart à demander au PO, pas à inventer.
- **Recherche** : même normalisation sans casse ni accents (`src/core/recherche.ts`) ; le SIRET
  se compare sans espaces.
- **Données de démo** : la base de démonstration reçoit des clients des trois types et
  quelques fiches « à préciser ».
- **Agent (MCP)** : `s12` (AC10) lit ces champs ; l'agent ne crée ni ne modifie aucun client
  (exclusion du PRD, `s13` AC7). La validation vit dans le service, jamais dans l'écran. Aucune
  donnée client dans le journal.
- `s19` se livre avant `s12`.

---
## Story s20-annuaire-entreprises — Remplir une fiche pro depuis l'annuaire public
Source: docs/intents/i001-champs-fiche-client.md

**As a** chargé d'affaire **I want** taper le SIRET ou le nom d'une entreprise pour retrouver sa
raison sociale, son adresse et sa forme juridique **so that** la fiche soit juste sans tout
taper, même depuis un téléphone.

### Complexity
4

### Acceptance criteria
- [ ] AC1 — Taper le SIRET d'une entreprise ou d'un organisme public connu de l'annuaire
  pré-remplit raison sociale, adresse et forme juridique ; ces champs restent modifiables avant
  l'enregistrement.
- [ ] AC2 — Taper un nom propose les entreprises et organismes publics correspondants ; en choisir
  un pré-remplit SIRET, raison sociale, adresse et forme juridique.
- [ ] AC3 — Annuaire en panne, trop lent (au-delà d'un délai fixé au plan) ou sans résultat : un
  message le dit, la saisie à la main reste possible et l'enregistrement aboutit avec les
  contrôles de `s19`.
- [ ] AC4 — Pour un client « particulier », l'annuaire n'est jamais appelé.

### Dependencies
s19-fiche-client-typee

### Agentic notes
**Complexité 4 — le risque est celui d'un service externe** : il peut tomber, ralentir, changer
ou limiter ses appels. Il ne sert qu'à pré-remplir ; il ne bloque jamais la création (AC3).

- **Quel annuaire** est une question ouverte de l'intention : la recherche compare l'API
  « Recherche d'entreprises » de l'État et l'API Sirene de l'INSEE (gratuité, clé, limites,
  entreprises « non diffusibles », organismes publics présents ou non), et le plan tranche. Un
  annuaire qui ne couvre pas les organismes publics est un écart à remonter au PO avant le plan.
- **Prise remplaçable** : un adaptateur dans `src/adapters/`, appelé côté serveur seulement.
  Une clé éventuelle va dans `.env.local`, jamais dans une variable `NEXT_PUBLIC_*`. Les tests
  utilisent un faux adaptateur : aucun test n'appelle le vrai service.
- **Délai** : un appel borné dans le temps ; au-delà, AC3. Aucune réponse de l'annuaire ni
  saisie de l'utilisateur dans le journal, seulement l'issue de l'appel.
- **Téléphone** : la recherche par nom doit rester utilisable à 390 px (liste de propositions).
- Piste complète (service externe, adaptateur) : `full`, quel que soit le score.

---
## Story s21-devis-identite-legale — Un devis qui porte l'identité légale du client
Source: docs/intents/i001-champs-fiche-client.md

**As a** chef d'entreprise **I want** que le devis envoyé à une entreprise ou à un organisme
public porte sa raison sociale, son SIRET, son numéro de TVA et son adresse de facturation
**so that** le devis soit sérieux et conforme.

### Complexity
3

### Acceptance criteria
- [ ] AC1 — Le PDF d'un devis pour un client « entreprise » ou « organisme public » affiche sa
  raison sociale, son SIRET, son numéro de TVA s'il est renseigné, et son adresse de
  facturation — à défaut, l'adresse du client.
- [ ] AC2 — Le PDF d'un devis pour un client « particulier » affiche son nom et son adresse, sans
  aucune mention d'entreprise.
- [ ] AC3 — Envoyer un devis à un client « à préciser » est refusé avec un message qui invite à
  compléter sa fiche ; le devis reste en brouillon et rien n'est envoyé.
- [ ] AC4 — Quand la fiche porte un contact, le PDF l'affiche (« À l'attention de » son nom et
  sa fonction) ; sans contact, aucune ligne vide n'apparaît.

### Dependencies
s07-devis-pdf-mail, s19-fiche-client-typee

### Agentic notes
Prolonge `s07` sans en changer les critères : le PDF garde sa règle « ni prix d'achat, ni
marge » (déjà testée en `s07`, ne pas la retester).

- **Mentions du client exigées sur un devis du bâtiment** : question ouverte de l'intention, à
  vérifier en recherche (sources officielles) avant le plan.
- AC3 est la règle « fiche à compléter avant d'envoyer un devis » de l'intention ; elle se
  vérifie dans le service d'envoi, pas seulement dans l'écran.
- La vue client du devis reste un objet de vue explicite (règle `entrees-et-sorties`).
