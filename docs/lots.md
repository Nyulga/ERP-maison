# Lots — ERP maison

Source : `docs/stories.md` (16 stories), `docs/chiffrage.md` (49 j sans IA, 19 j avec IA,
forfait 37 j). Les chiffres ci-dessous en viennent : ils ne sont pas une seconde
source.
Les 16 stories du backlog sont réparties ici, **chacune dans un lot et un seul**.

---

## Lot 1 — Le devis envoyé, l'agent branché, l'encaissement (lot initial)

**Stories** : `s01-connexion-equipe`, `s16-administration-equipe`, `s02-gerer-clients`,
`s03-gerer-chantiers`, `s04-catalogue-produits`, `s05-ouvrages-types`,
`s06-devis-depuis-ouvrage`, `s07-devis-pdf-mail`, `s08-devis-statuts`,
`s09-stock-et-mouvements`, `s12-mcp-lecture-domaine`, `s13-mcp-ecriture-devis`,
`s14-lien-paiement-envoye`, `s15-paiement-encaisse`.

**Dépendances** : aucune dépendance externe au lot. L'enchaînement interne est
`s01 → s16`, `s01 → s02 → s03`, `s01 → s04 → s05`, puis `s03 + s05 + s16 → s06 → s07 → s08` ;
`s03 + s04 → s09` ; `s05 + s06 + s09 + s16 → s12`, puis `s08 + s12 → s13` ; et
`s07 + s08 → s14 → s15`. La **Fondation** du chiffrage est consommée ici, avant `s01`.
`s16` porte un numéro élevé parce qu'elle est née de la revue du découpage, mais elle se
livre en deuxième : sans elle, l'entreprise reste au compte unique créé à l'installation.

**Agrandi le 2026-12-02** : l'encaissement (`s14`, `s15`) et le serveur MCP (`s12`, `s13`)
viennent des anciens lots 4 et 3. `s09-stock-et-mouvements` les accompagne parce que
`s12` en dépend (l'agent lit les quantités en stock). Le lot compte ainsi **7 stories
notées 4** sur 14.

**Chiffrage** : **45 j sans IA · 17,5 j avec IA · forfait 34 j** (15 300 € HT),
Fondation comprise (6 j / 2,5 j).

### Pourquoi ce lot

Pour ce lot initial, j’ai sélectionné ces user stories car elles représentent le cœur de l’application que je souhaite développer. Mon objectif principal est, dans un premier temps, de pouvoir gérer, suivre et contrôler efficacement les chantiers et les projets.

Mon logiciel actuel n’intègre pas de fonctionnalités de gestion de projet ou de stock. Étant utilisé par plusieurs collaborateurs, ce manque de centralisation entraîne parfois une perte d’informations et des difficultés à identifier à quel projet certaines données sont rattachées.

J’ai également choisi d’intégrer l’agent IA dès le premier lot afin d’évaluer la pertinence de son assistance dans la création de projets. Cela me permettra de tester son fonctionnement, de commencer à cadrer son comportement et de l’améliorer progressivement pour qu’il soit cohérent avec les besoins métier.

Enfin, l’intégration du paiement dès cette première phase répond à un besoin opérationnel. Si je souhaite commencer à utiliser le logiciel avant qu’il atteigne sa version finale, il est indispensable de pouvoir encaisser les paiements et ainsi exploiter l’application dans des conditions réelles.

### Sortie du lot

J'attends en sortie qu'une fois mon projet créé, je puisse ou non demander l'assistance à mon IA pour m'aider sur ce projet si besoin, puis avec ça faire un devis et pouvoir l'envoyer directement au bon client. Enfin, pour le paiement, c'est qu'une fois l'intervention réalisée, il faut bien que le client puisse payer le devis (une facture sera éditée par un autre logiciel pour l'instant).

---

## Lot 2 — Le stock confronté au devis, et les tarifs

**Stories** : `s10-devis-confronte-stock`, `s11-import-tarifs`.

**Dépendances** : lot 1 — `s10` a besoin de `s06` et `s09`, `s11` de `s04` et `s06`.

**Chiffrage** : **4 j sans IA · 1,5 j avec IA · forfait 3 j** (1 350 € HT).

**Pourquoi** : l'hypothèse du PRD parle du devis produit « depuis la bibliothèque
d'ouvrages types **et le stock** ». Le lot 1 livre le stock (`s09`) mais ne le confronte
pas encore au devis. Ce lot ferme l'écart, et l'import de tarifs rend les prix d'achat —
donc la marge — tenables sans retaper le catalogue à la main.

**Sortie** : un devis affiche ce qui est en stock et ce qu'il faut acheter, et les prix
d'achat se mettent à jour par import d'un fichier.

---

## Ordre

Ordre retenu : **lot 1 → lot 2**, pour 49 j sans IA et 19 j avec IA, soit les 37 jours de
forfait de `docs/chiffrage.md`. Le lot 2 ne peut pas passer avant : `s10` a besoin du devis
(`s06`) et du stock (`s09`) livrés par le lot 1.

Vérification de couverture : 14 + 2 = **16 stories**, soit tout le backlog, sans doublon et
sans story orpheline.
