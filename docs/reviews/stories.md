# Stories Review — ERP maison

**Revue n°2**, le 2026-12-01, déléguée à un sous-agent en contexte neuf
(`stories-reviewer`), distinct de celui de la revue n°1.

> La revue n°1 (`Max severity: critical`) n'est pas écrasée sans trace : elle est
> conservée dans l'historique git, au commit `43f3a95`. Ses neuf constats ont été corrigés
> en `473eee9`, et le relecteur de ce tour a vérifié un par un qu'ils sont tous traités.

**Sources revues** (aucun intent lié : `docs/intents/` n'existe pas, les 15 stories
déclarent toutes `Source: docs/prd.md` — le périmètre approuvé est le PRD seul, aucun
export tracker à fournir) :

- `docs/prd.md` — en-tête « Cadré le 2026-12-01 à partir de `docs/brief.md` », 10 features
  dans « In scope (core loop) ».
- `docs/stories.md` — en-tête « périmètre de 10 fonctionnalités, 2026-12-01 », 15 stories
  `s01` → `s15`. Révision postérieure à celle de la revue n°1 (`b355be7`) ; le relecteur
  n'ayant pas d'outil shell, il l'identifie par son contenu et non par son SHA. Elle
  correspond au commit `473eee9`.
- `templates/stories-review-checklist.md`.
- `docs/chiffrage.md` et `docs/lots.md` sont des dérivés aval : hors périmètre de cette
  revue.

## Perimeter coverage

| PRD feature (In scope) | Covered by | OK ? |
|---|---|---|
| Authentification et rôles de bureau (4) | s01-connexion-equipe (AC1–AC7) | ✅ |
| Clients (2) | s02-gerer-clients | ✅ |
| Chantiers (2) | s03-gerer-chantiers | ✅ |
| Catalogue produits et stock (3) | s04-catalogue-produits, s09-stock-et-mouvements, s10-devis-confronte-stock | ✅ |
| Bibliothèque d'ouvrages types (3) | s05-ouvrages-types | ✅ |
| Devis depuis un ouvrage type, relié au stock, avec marge (3) | s06-devis-depuis-ouvrage, s10, s08-devis-statuts (états) | ✅ |
| PDF du devis et envoi par mail (4) | s07-devis-pdf-mail | ✅ |
| Serveur MCP sur les domaines de l'ERP (4) | s12-mcp-lecture-domaine (lecture, 6 domaines), s13-mcp-ecriture-devis (écriture, 2 domaines) | ⚠️ partiel (M1) |
| Encaissement d'un devis accepté par lien de paiement (4) | s14-lien-paiement-envoye, s15-paiement-encaisse | ✅ |
| Catalogue fournisseur par import d'un fichier de tarifs (3) | s11-import-tarifs | ⚠️ partiel (M2) |

- [x] Chaque feature du tableau « In scope » est portée par au moins une story (deux
  couvertures incomplètes : M1, M2)
- [x] Aucun intent lié ; rien à vérifier côté tracker (absence de `docs/intents/`
  constatée, pas supposée)

## Scope

- [x] Aucune exclusion du PRD n'est réintroduite : réservation de stock (s10 l'écarte),
  facturation (s14 l'assume comme limite), scan code-barres et rôles terrain (s09 les
  écarte explicitement), connexion directe distributeurs (s11), agent intégré à l'ERP
  (s12/s13 gardent l'agent dehors), espace client externe (aucune story) — tous
  correctement tenus dehors.
- [ ] Aucune story ne dépasse le périmètre → **presque** : trois ajouts modestes non
  promis par le PRD (m1, m2), à acter plutôt qu'à laisser passer en silence.

## Story quality

- [x] Chaque story est une tranche livrable de bout en bout : aucune story « base de
  données », « API » ou « couche auth ». Le socle technique est absorbé dans s01, qui
  livre une connexion réelle.
- [x] Chaque critère d'acceptation est transformable en test (formulations à cas négatif
  explicite, y compris s07 AC4 et s15 AC2/AC3)
- [x] Agentic notes présentes et utiles sur les 15 stories (pièges nommés, aucun nom de
  fichier ni de framework — correct avant `/ztp-architect`)
- [x] Complexité notée partout, aucun 5, et les six 4 (s01, s07, s12, s13, s14, s15)
  énoncent chacun leur risque

## The list as a whole

- [x] Ordre exécutable : toutes les dépendances pointent vers un numéro inférieur, aucun
  cycle. Vérifié une par une (s01 ∅ · s02→s01 · s03→s02 · s04→s01 · s05→s04 · s06→s03,s05
  · s07→s06,s02 · s08→s07 · s09→s04,s03 · s10→s06,s09 · s11→s04 · s12→s05,s06,s09
  · s13→s12,s08 · s14→s07,s08 · s15→s14).
- [x] Aucune référence avant : l'état « payé » est bien introduit par s15 seul (le défaut
  M3 de la revue n°1 est corrigé).
- [x] Ids conformes `s<number>-<slug>`, uniques, courts, stables.
- [ ] Pas de chevauchement → **un cumul de valeurs dans s01** (M3).

## Findings

**major (M1) — s12 / s13, écriture MCP limitée à 2 domaines sur 6.** Le PRD écrit :
« Expose chantiers, clients, catalogue, stock, ouvrages types et devis à l'agent du
client, **en lecture puis en écriture** ». s12 couvre la lecture des six domaines, mais
s13 ne couvre l'écriture que sur chantier et devis brouillon. Aucune story ne permet à
l'agent de créer un client, un produit, un ouvrage type ou un mouvement de stock, et
**aucune note n'enregistre ce rétrécissement**. Le critère de succès n°5 du PRD, lui, ne
demande que chantier + devis brouillon : la réduction est probablement la bonne décision,
mais elle doit être écrite — soit un AC d'écriture par domaine, soit une ligne qui acte que
l'écriture MCP se limite au scénario cible du critère 5.

**major (M2) — s11-import-tarifs, le format Excel n'est couvert par aucun AC.** Le PRD
promet deux fois « un fichier **CSV ou Excel** » (tableau In scope, feature 10 ; et
*Constraints* → « il accepte un CSV ou un Excel, d'où qu'il vienne »). Les six AC de s11
ne parlent que de CSV (AC1 : « Déposer un fichier CSV valide »), et les notes renvoient le
format « au moment du design ». En l'état, un Excel refusé par l'implémentation passerait
tous les tests de la story. Soit un AC couvre le `.xlsx`, soit le découpage acte
explicitement que seul le CSV est livré dans ce périmètre.

**major (M3) — s01-connexion-equipe cumule trois valeurs, et délègue sa propre scission au
plan.** La story porte l'accès (AC1–AC5), l'administration des membres et des rôles
(AC6–AC7) et les réglages d'entreprise (AC8) — 8 AC, la plus lourde du backlog. Les notes
le reconnaissent et renvoient la décision à l'étape suivante : « Si le plan dépasse dix
tâches, la scinder en deux ». C'est précisément la décision que le découpage doit prendre
maintenant : un `/ztp-plan` n'a pas mandat pour créer une story. Les deux moitiés sont
chacune livrables et testables seules (l'accès d'abord, l'administration ensuite) ; s02 et
s04 ne dépendent que de la première. À trancher ici, pas plus tard.

**minor (m1) — s01 AC8 / s06 AC2 / s07 AC1, TVA et réglages d'entreprise ne sont promis
par aucune ligne du PRD.** Le tableau In scope décrit le devis comme « chiffrer matériel
et main d'œuvre, calculer la marge » — ni TVA, ni total TTC, et les réglages d'entreprise
(taux horaire, taux de TVA) n'apparaissent dans aucune feature. Rien ne les interdit non
plus (l'exclusion ne porte que sur « TVA multiple, autoliquidation » au titre de la
facturation) et un devis sans TTC serait inutilisable : l'ajout est juste, mais c'est un
ajout au périmètre, à assumer d'une ligne.

**minor (m2) — s08 AC4 et s06 AC5, deux petits ajouts hors promesse.** s08 AC4 (« nombre
de devis envoyés et acceptés pour une période ») est une vue de comptage que le PRD ne
demande pas dans sa feature devis — elle sert la mesure du critère de succès n°4, donc
elle se défend, mais elle doit être revendiquée comme telle. s06 AC5 introduit la « ligne
libre », au-delà du « ajuster les quantités » du PRD.

**minor (m3) — s05-ouvrages-types n'a aucun AC de modification, alors que s06 AC4 teste
cette modification.** s06 AC4 dit « Modifier l'ouvrage type après la création du devis ne
change aucun montant du devis déjà créé » : il teste le comportement d'une capacité
qu'aucun AC de s05 ne livre (s05 couvre créer, ajouter un temps de pose, refuser un
produit absent, dupliquer). Même trou plus léger sur s04, qui n'a pas d'AC de mise à jour
d'un prix à la main alors que le PRD dit « Prix de vente saisis à la main ». Un AC
d'édition dans s05 (et s04) ferme la boucle.

**minor (m4) — s12, l'émission du jeton n'a pas d'AC.** AC3 (« un jeton révoqué par son
propriétaire ») et AC4 (« l'utilisateur qui l'a émis ») présupposent une création de jeton
par l'utilisateur, mais aucun critère ne la couvre. Sans elle, la story n'est pas livrable
seule : un AC « l'utilisateur crée un jeton, le voit une fois, et peut le révoquer »
manque.

**minor (m5) — s12 / s13, la limite par rôle exigée par le PRD n'a pas de test.** Le PRD
écrit, pour la feature MCP : « Accès **limité au rôle de l'utilisateur** qui l'a branché ».
s12 AC4 ne teste que le cloisonnement par entreprise, pas par rôle. Dans ce périmètre la
seule frontière de rôle est l'administration (s01), et aucun outil MCP d'administration
n'est listé : la contrainte est donc quasi vide — mais il faut l'écrire (« le serveur MCP
n'expose aucun outil d'administration »), sinon la phrase du PRD reste sans vérification.

## Ce qui est juste, et à ne pas casser en corrigeant

Le gel des prix sur la ligne de devis (s06 AC4), l'exclusion des prix d'achat et de la
marge du PDF client (s07 AC2), la non-écrasure des prix de vente à l'import (s11 AC6),
l'atomicité de l'import (s11 AC5), la lecture sans effet de bord du MCP (s12 AC6),
l'interdiction faite à l'agent d'envoyer ou d'accepter un devis (s13 AC3), l'invalidation
du lien précédent (s14 AC5), la signature et l'idempotence de la notification de paiement
(s15 AC2/AC3) : ce sont exactement les pièges qu'un découpage rate d'habitude, et ils sont
tous posés.

**Fichier à corriger** : `docs/stories.md` — M1 → s13 ; M2 → s11 ; M3 → s01 ; m1 à m5
ponctuels.

Max severity: major
Stories ready: no
