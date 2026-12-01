# Chiffrage — ERP maison

Source : `docs/stories.md` (16 stories) et `docs/prd.md` (10 features).
Base de prix : **450 € / jour**. Tous les montants sont HT.

## La grille

Deux valeurs par note : une **basse**, qui suppose que rien ne dérape, et une **haute**,
qui suppose que le piège connu de la note se présente vraiment. Chacune a sa raison.

| Note | Basse | Pourquoi cette basse | Haute | Pourquoi cette haute |
|---|---|---|---|---|
| 1 — un CRUD simple | 0,5 j | Le modèle existe déjà, l'écran se dérive du design system, rien à décider. | 1 j | Le modèle est à créer avec ses validations, et la liste a besoin d'un tri ou d'un filtre. |
| 2 — un formulaire, un enregistrement, une liste | 1 j | Un formulaire sur un socle en place, deux ou trois champs, un test par critère. | 2 j | Plusieurs règles de validation, une recherche, et les cas d'erreur à couvrir un par un. |
| 3 — logique métier, plusieurs états | 2 j | Deux états, une transition, un calcul isolé et testable. | 4 j | Plusieurs états avec des transitions à refuser **côté serveur**, des montants à figer, et une cohérence à prouver par les tests plutôt qu'à affirmer. |
| 4 — intégrations, paiement, rôles | 4 j | Le contrat du service externe est documenté et stable, un seul rôle à vérifier, le chemin nominal suffit. | 7 j | Un service externe à configurer hors du dépôt, ses échecs à traiter, sa sécurité à démontrer — signature, idempotence, révocation — et une trace à produire. C'est le cas de nos sept stories à 4. |

Aucune story du backlog n'est notée 1, et aucune n'est notée 5 : la grille couvre quand
même la note 1, parce qu'un lot ultérieur en contiendra.

## Le détail, story par story

| Story | Note | Basse (j) | Haute (j) |
|---|---|---|---|
| **Fondation** (socle, tests, environnement, déploiement, design system) | — | 4 | 8 |
| s01-connexion-equipe | 4 | 4 | 7 |
| s02-gerer-clients | 2 | 1 | 2 |
| s03-gerer-chantiers | 2 | 1 | 2 |
| s04-catalogue-produits | 2 | 1 | 2 |
| s05-ouvrages-types | 3 | 2 | 4 |
| s06-devis-depuis-ouvrage | 3 | 2 | 4 |
| s07-devis-pdf-mail | 4 | 4 | 7 |
| s08-devis-statuts | 2 | 1 | 2 |
| s09-stock-et-mouvements | 3 | 2 | 4 |
| s10-devis-confronte-stock | 3 | 2 | 4 |
| s11-import-tarifs | 3 | 2 | 4 |
| s12-mcp-lecture-domaine | 4 | 4 | 7 |
| s13-mcp-ecriture-devis | 4 | 4 | 7 |
| s14-lien-paiement-envoye | 4 | 4 | 7 |
| s15-paiement-encaisse | 4 | 4 | 7 |
| s16-administration-equipe | 4 | 4 | 7 |
| **TOTAL** | | **46** | **85** |

La ligne **Fondation** n'est pas une story : c'est la mise en place du socle technique, de
la chaîne de tests, de l'environnement et du déploiement sur l'instance hébergée, plus les
fondations du design system. Elle est comptée une fois, avant la première story.

### Les totaux refaits à la main

Par paquets de notes, pour vérifier le tableau sans le relire ligne à ligne :

- quatre stories à 2 → 4 × 1 = **4 j** basse, 4 × 2 = **8 j** haute
- cinq stories à 3 → 5 × 2 = **10 j** basse, 5 × 4 = **20 j** haute
- sept stories à 4 → 7 × 4 = **28 j** basse, 7 × 7 = **49 j** haute
- sous-total stories : 4 + 10 + 28 = **42 j** basse, 8 + 20 + 49 = **77 j** haute
- Fondation : **4 j** basse, **8 j** haute
- **total : 46 j basse, 85 j haute**

En euros, à 450 € / jour : **20 700 € HT** en basse, **38 250 € HT** en haute.

## Le prix client

**Forfait : 29 250 € HT**, soit 65 jours.

Pourquoi ce montant, et pas un autre :

- Il tombe **juste sous le point milieu de la fourchette** (20 700 € – 38 250 €), arrondi
  au jour entier. Défendable devant le client sans arithmétique tordue.
- La **basse suppose que les sept stories à 4 se passent bien** : deux intégrations
  externes, un paiement avec signature et idempotence, un serveur MCP qui expose toutes
  les données de l'entreprise, une frontière de rôle à tenir côté serveur. Qu'aucune des
  sept ne dérape est improbable.
- La **haute suppose qu'elles dérapent toutes**, ce qui est tout aussi improbable et
  rendrait le prix difficile à faire accepter à une TPE.
- Le forfait laisse **19 jours de marge** au-dessus de l'estimation basse. C'est ce qui
  absorbe les aléas sans revenir demander un avenant au client.

Ce que le forfait **ne couvre pas**, et qui doit être dit au client avant signature :

- Les **coûts récurrents** : hébergement de l'instance, service d'envoi d'e-mails,
  commission du prestataire de paiement. Ils sont à sa charge, pas dans le forfait.
- Les **ouvrages types à paramétrer** : c'est son savoir-faire, donc son travail de
  saisie. Le produit fournit l'outil, pas le contenu.
- Tout ce qui est en *Out of scope* du PRD — la facturation en premier lieu.

## Recalcul à l'aveugle

Second passage, en additionnant les 16 lignes de stories du tableau une à une, sans
reprendre les sous-totaux par note.

Basse : 4 + 1 + 1 + 1 + 2 + 2 + 4 + 1 + 2 + 2 + 2 + 4 + 4 + 4 + 4 + 4 = **42 j**
Haute : 7 + 2 + 2 + 2 + 4 + 4 + 7 + 2 + 4 + 4 + 4 + 7 + 7 + 7 + 7 + 7 = **77 j**
Avec la Fondation (4 / 8) : **46 j** basse, **85 j** haute.

**Écart avec le premier calcul : 0 jour sur les deux bornes.** Les deux chemins — par
paquets de notes, puis ligne à ligne — donnent le même résultat, ce qui valide le tableau
et pas seulement l'addition.
