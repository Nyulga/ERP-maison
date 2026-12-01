# Lots — ERP maison

Source : `docs/stories.md` (16 stories), `docs/chiffrage.md` (49 j sans IA, 19 j avec IA,
forfait 37 j). Les chiffres ci-dessous en viennent : ils ne sont pas une seconde
source.
Les 16 stories du backlog sont réparties ici, **chacune dans un lot et un seul**.

---

## Lot 1 — Le devis envoyé (lot initial)

**Stories** : `s01-connexion-equipe`, `s16-administration-equipe`, `s02-gerer-clients`,
`s03-gerer-chantiers`, `s04-catalogue-produits`, `s05-ouvrages-types`,
`s06-devis-depuis-ouvrage`, `s07-devis-pdf-mail`, `s08-devis-statuts`.

**Dépendances** : aucune dépendance externe au lot. L'enchaînement interne est
`s01 → s16`, `s01 → s02 → s03`, `s01 → s04 → s05`, puis `s03 + s05 → s06 → s07 → s08`. La
**Fondation** du chiffrage est consommée ici, avant `s01`. `s16` porte un numéro élevé
parce qu'elle est née de la revue du découpage, mais elle se livre en deuxième : sans
elle, l'entreprise reste au compte unique créé à l'installation.

**Chiffrage** : **27 j sans IA · 10,75 j avec IA · forfait 20,5 j** (9 225 € HT),
Fondation comprise (6 j / 2,5 j).

### Pourquoi ce lot

Parce que c'est le seul lot qui met l'hypothèse du PRD à l'épreuve. Tant qu'un devis n'est
pas parti chez un vrai client depuis l'ERP, je ne sais pas si ce produit remplace le
logiciel de devis existant — et c'est la seule question qui décide si la suite vaut d'être
construite. Tout le reste du backlog enrichit une boucle dont je n'ai pas encore prouvé
qu'elle tenait.

C'est aussi le lot qui porte le risque le plus structurel du projet : `s01` installe les
permissions côté serveur et le rattachement de chaque donnée à une entreprise. Ce choix-là
ne se rattrape pas plus tard sans reprendre tout le modèle de données.

### Sortie du lot

Un devis complet part chez un client, en PDF, par mail, depuis l'ERP : chantier créé,
ouvrage type appliqué, quantités ajustées, marge calculée, devis envoyé puis marqué
accepté ou refusé. À ce moment-là, le compteur du signal d'hypothèse — 8 devis sur 10
envoyés depuis l'ERP — commence à tourner, et les critères de succès 2, 3 et 4 du PRD
deviennent mesurables.

---

## Lot 2 — Le stock et les tarifs

**Stories** : `s09-stock-et-mouvements`, `s10-devis-confronte-stock`, `s11-import-tarifs`.

**Dépendances** : lot 1 — `s09` a besoin de `s03` et `s04`, `s10` de `s06` et `s09`,
`s11` de `s04`.

**Chiffrage** : **6 j sans IA · 2,25 j avec IA · forfait 4,5 j** (2 025 € HT).

**Pourquoi** : l'hypothèse du PRD parle du devis produit « depuis la bibliothèque
d'ouvrages types **et le stock** ». Le lot 1 n'en couvre que la première moitié. Ce lot
ferme l'écart, et l'import de tarifs rend les prix d'achat — donc la marge — tenables sans
retaper le catalogue à la main.

**Sortie** : un devis affiche ce qui est en stock et ce qu'il faut acheter, et les prix
d'achat se mettent à jour par import d'un fichier.

---

## Lot 3 — L'agent branché

**Stories** : `s12-mcp-lecture-domaine`, `s13-mcp-ecriture-devis`.

**Dépendances** : lots 1 et 2 — `s12` a besoin de `s05`, `s06` et `s09` ; `s13` de `s12`
et `s08`.

**Chiffrage** : **8 j sans IA · 3 j avec IA · forfait 6 j** (2 700 € HT).

**Pourquoi** : c'est l'identité du produit, et c'est aussi pour ça qu'il arrive en
troisième. Un serveur MCP branché sur un ERP vide ne sert à rien : il lui faut un
catalogue, des ouvrages types, du stock et des devis à exposer. Le mettre avant, ce serait
le brancher sur du vide — le brief le disait déjà.

**Sortie** : le scénario cible du brief s'exécute depuis l'agent du client — un chantier
créé et un devis brouillon préparé sans ouvrir l'ERP, avec l'envoi au client qui reste un
geste humain. Critère de succès 5 du PRD.

---

## Lot 4 — L'encaissement

**Stories** : `s14-lien-paiement-envoye`, `s15-paiement-encaisse`.

**Dépendances** : lot 1 seulement — `s14` a besoin de `s07` et `s08`, `s15` de `s14`.

**Chiffrage** : **8 j sans IA · 3 j avec IA · forfait 6 j** (2 700 € HT).

**Pourquoi** : c'est le seul lot qui rapporte directement de l'argent, en raccourcissant
le délai d'encaissement. Il est placé en quatrième parce qu'il porte un risque comptable —
double paiement, montant erroné, notification non vérifiée — qu'il vaut mieux affronter
sur un produit déjà utilisé quotidiennement que sur un produit qu'on découvre.

**Sortie** : un devis accepté est payé par le client via un lien, et l'ERP constate le
paiement sans intervention manuelle sur le statut. Critère de succès 6 du PRD.

---

## Ordre et marge de manœuvre

Ordre retenu : **lot 1 → lot 2 → lot 3 → lot 4**, pour 49 j sans IA et 19 j avec IA, soit
les 37 jours de forfait de `docs/chiffrage.md`.

Une seule souplesse existe, et elle est utile à connaître : le **lot 4 ne dépend que du
lot 1**. Si l'encaissement devenait urgent — un client qui paie mal, de la trésorerie à
rentrer — il peut passer avant les lots 2 et 3 sans rien casser. Les lots 2 et 3, eux, ne
peuvent pas être interchangés : le lot 3 a besoin du stock livré par le lot 2.

Vérification de couverture : 9 + 3 + 2 + 2 = **16 stories**, soit tout le backlog, sans
doublon et sans story orpheline.
