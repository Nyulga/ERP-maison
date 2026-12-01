# Stories Review — ERP maison

**Revue n°3**, le 2026-12-01, déléguée à un sous-agent en contexte neuf
(`stories-reviewer`), distinct des relecteurs des revues n°1 et n°2.

> Les revues précédentes ne sont pas écrasées sans trace : revue n°1
> (`Max severity: critical`) au commit `43f3a95`, revue n°2 (`Max severity: major`) au
> commit `56b7304`. Leurs constats ont été corrigés en `473eee9` puis `802145a`, et le
> relecteur de ce tour a vérifié un par un qu'ils sont tous traités.

**Sources revues** — identifiées par leur contenu : le relecteur n'a ni shell ni git, il
**n'a donc pas pu vérifier les SHA** `43f3a95`, `56b7304`, `802145a` ; il les prend comme
contexte, pas comme preuve.

- `docs/prd.md` — en-tête « Cadré le 2026-12-01 à partir de `docs/brief.md` », 10 features
  dans « In scope (core loop) », *Out of scope* exhaustif.
- `docs/stories.md` — en-tête « périmètre de 10 fonctionnalités, 2026-12-01 », 16 stories
  `s01` → `s16`, toutes `Source: docs/prd.md`. Correspond au commit `802145a`.
- `templates/stories-review-checklist.md`.
- **Aucun intent lié** : `docs/intents/` n'existe pas (constaté par recherche, pas
  supposé). Périmètre approuvé = le PRD seul, aucun export tracker à exiger.
- `docs/reviews/stories.md` (revue n°2) lu comme contexte ; `docs/chiffrage.md` et
  `docs/lots.md` sont des dérivés aval (ils consomment bien 16 stories) — hors périmètre
  de cette revue.
- Les trois majeurs de la revue n°2 sont traités : M1 → PRD + `s13` AC7 et notes ;
  M2 → PRD (CSV seul) + `s11` ; M3 → `s01` scindée, `s16` créée. Les cinq mineurs aussi
  (`s04` AC5, `s05` AC5, `s12` AC7, `s12` AC8, revendications de `s06` AC5 et `s08` AC4
  désormais inscrites au PRD).

## Perimeter coverage

| PRD feature (In scope) | Portée par | OK ? |
|---|---|---|
| Authentification et rôles de bureau (4) — accès + administration + réglages | s01 (AC1–AC5 : accès, session, cloisonnement) + s16 (AC1/AC3 membre et rôle, AC4 réglages) | ✅ |
| Clients (2) | s02 (AC1–AC4, recherche incluse) | ✅ |
| Chantiers (2) | s03 (client, adresse, période, liste) | ✅ |
| Catalogue produits et stock (3) | s04 (prix saisis, AC5 modif) + s09 (quantité, entrées/sorties tracées qui/quand/chantier) + s10 (confrontation) + s11 (prix d'achat par import) | ✅ |
| Bibliothèque d'ouvrages types (3) | s05 (composition AC1/AC5, duplication AC4, temps de pose AC2) | ✅ |
| Devis depuis ouvrage type, stock, marge (3) | s06 (ouvrage, ligne libre, TVA unique, TTC, marge, brouillon) + s10 (stock) + s07 (envoyé) + s08 (accepté/refusé + comptage AC4) | ✅ |
| PDF du devis et envoi par mail (4) | s07 (AC1–AC5) | ✅ |
| Serveur MCP (4) | s12 (lecture des 6 domaines AC1, jeton AC7, révocation AC3, trace AC5, aucun outil d'admin AC8) + s13 (écriture limitée au chemin cible AC1/AC2/AC7) | ✅ |
| Encaissement par lien de paiement (4) | s14 (lien, montant dérivé, échec) + s15 (notification vérifiée, rapprochement, payé) | ✅ |
| Catalogue fournisseur par import CSV (3) | s11 (AC1–AC6 : correspondance, création, rejet, rapport) | ✅ |

Critères de succès : n°4 → `s08` AC4 ; n°5 → `s13` ; n°6 → `s15`. Les n°1, 2 et 3 sont de
livraison et d'usage, pas de découpage.

- [x] Chaque feature du tableau « In scope » est portée par au moins une story
- [x] Aucun intent lié ; absence de `docs/intents/` constatée, aucun pointeur tracker
  invoqué

## Scope

- [x] Aucune exclusion du PRD réintroduite. Vérifié ligne à ligne sur les exclusions qui
  *ressemblent* à une fuite : l'entrée de stock de `s09` AC2 n'est pas la « réception en
  stock » exclue (aucune commande fournisseur, aucun accusé de réception) ; le lien de
  paiement de `s14` n'ouvre aucun espace client (le client ne se connecte à rien) ; `s11`
  tient le CSV seul et écarte le classeur Excel ; `s13` AC7 referme l'écriture agent sur
  clients, catalogue, ouvrages types et stock ; `s09` ne crée aucun rôle terrain ; aucune
  facturation, aucun planning, aucun multi-dépôt, aucune inscription en ligne.
- [x] Aucune story ne dépasse le périmètre — une seule addition non promise, modeste et
  argumentée (m5).

## Story quality

- [x] 16 tranches de bout en bout, aucune couche technique (`s01` livre une connexion
  réelle, pas « l'auth » ; aucune story « base de données » ni « API »)
- [x] Chaque critère est transformable en test, cas négatif explicite compris (`s07` AC4,
  `s11` AC5, `s12` AC6, `s15` AC2/AC3, `s16` AC2/AC5)
- [x] Agentic notes présentes et utiles sur les 16 stories, sans nom de fichier ni de
  framework — correct avant `/ztp-architect`
- [x] Aucune note 5 ; sept notes 4 (`s01`, `s07`, `s12`, `s13`, `s14`, `s15`, `s16`) et
  chacune énonce son risque (décompte de l'en-tête vérifié story par story)

## The list as a whole

- [x] Ordre exécutable, **dans les deux lectures** : l'ordre de livraison annoncé
  (`s01` → `s16` → `s02`…`s08` → `s09`…`s11` → `s12`/`s13` → `s14`/`s15`) et l'ordre du
  fichier sont tous deux exécutables, car toute dépendance de `s16` tient en `s01`. Deps
  vérifiées une par une : s01 ∅ · s02→s01 · s03→s02 · s04→s01 · s05→s04 · s06→s03,s05
  · s07→s06,s02 · s08→s07 · s09→s04,s03 · s10→s06,s09 · s11→s04 · s12→s05,s06,s09
  · s13→s12,s08 · s14→s07,s08 · s15→s14 · s16→s01. Aucun cycle.
- [x] Aucune référence avant : les renvois vers `s10`, `s11`, `s16` sont informatifs et
  formulés au futur ; l'état « payé » n'apparaît que dans `s15`.
- [x] Ids `s<number>-<slug>`, 16 uniques, stables ; `s16` prend le prochain numéro libre
  plutôt que de décaler quinze ids — bon réflexe, et l'en-tête l'explique.
- [x] Aucun chevauchement : `s01`/`s16` nettement séparées (accès vs administration),
  `s04`/`s09`/`s10` distinctes (ce qui existe / combien / ce qui manque), `s07`/`s14`
  envoient deux objets différents.

## Findings

**minor (m1) — `s05`, renvoi mort vers `s01` (AC8).** Les notes de `s05` disent « c'est un
réglage de l'entreprise, posé en `s01` (AC8) » ; depuis la scission, `s01` n'a plus que
AC1–AC5. Un agent qui exécute `s05` ira chercher un critère qui n'existe pas. Pointer
`s16` AC4, ou `s01` sans numéro comme le fait déjà `s06`.

**minor (m2) — l'existence des deux réglages à l'installation n'est portée par aucun AC.**
`s01` ne la décrit qu'en prose, alors que `s06` AC2 calcule avec le taux horaire et le taux
de TVA. Dans l'ordre de livraison annoncé, `s16` AC4 passe avant `s06`, donc rien ne
casse ; dans l'ordre du fichier, `s06` arrive avant `s16` et repose sur un prérequis non
testé. Un AC dans `s01` (« après installation, les deux réglages existent avec une valeur
par défaut, affichée ») ferme le trou dans les deux lectures.

**minor (m3) — `s11` AC2 crée des produits sans prix de vente, et personne ne dit ce
qu'ils font dans un devis.** Le PRD assume ce cas (« prix de vente saisis à la main, prix
d'achat alimentés par l'import »), donc ce n'est pas une promesse trahie — mais `s04` ne
déclare aucun champ obligatoire, et un produit créé par import peut entrer dans un ouvrage
type (`s05` AC1) puis dans un devis : ligne à 0 €, marge négative, en silence, sans
qu'aucun AC de `s04`, `s05`, `s06` ou `s11` ne l'attrape. C'est le mineur le plus coûteux
de la liste : une ligne de note ou un AC (produit importé non chiffré = visiblement
incomplet, ou signalé au rapport d'import) suffit.

**minor (m4) — `s07`, fait faux dans une note de risque.** « seule dépendance externe du
périmètre » : le PRD en compte deux et `s14` se présente elle-même comme « deuxième
intégration externe ». Écrire « première des deux dépendances externes ».

**minor (m5) — `s16` AC6 (désactiver un membre) va au-delà du texte de la feature 1**
(« créer un membre, lui attribuer un rôle, fixer les réglages »). Aucune exclusion ne
l'interdit et les notes le justifient bien (ne pas casser l'historique) : c'est juste, mais
à revendiquer d'une ligne, comme le fichier le fait déjà pour `s08` AC4.

**minor (m6) — `s16`, le garde-fou du dernier chef d'entreprise est un piège sans AC.**
« Ne doit pas pouvoir se retirer ses propres droits ni se désactiver » est parfaitement
testable et vit à côté de deux frontières de rôle qui, elles, ont leurs tests (AC2, AC5).
En faire un AC.

**minor (m7) — `s16` AC1 ne dit pas comment le mot de passe initial est posé.** « Ce
membre peut ensuite se connecter » reste testable, mais si la réponse est « invitation par
mail », `s16` — livrée en deuxième — dépend du service d'envoi introduit par `s07`, et
l'ordre annoncé tombe. Une ligne de note tranche (mot de passe initial fixé par le chef
d'entreprise, aucun mail) et protège l'ordre.

**minor (m8) — traçabilité du périmètre, hors `stories.md`.** Le PRD a été resserré après
la revue n°2 — Excel retiré du scope et versé en *Out of scope*, écriture MCP réduite au
chemin du critère 5 avec exclusion explicite de l'écriture agent, TVA/TTC et réglages
d'entreprise ajoutés aux features 1 et 6. Deux des trois majeurs de la revue n°2 sont donc
résolus en **rétrécissant le périmètre**, pas le découpage. C'est légitime (le PRD est le
document du PO, et aucun intent n'est requis quand c'est lui qui le réécrit), mais rien ne
le date : l'en-tête lit toujours « Cadré le 2026-12-01 », identique à la version revue au
tour 2, et aucune ligne de révision ne distingue les deux. Ajouter un marqueur de révision
au PRD rendrait les revues suivantes comparables.

## Ce qui est juste, et à ne pas casser en corrigeant

La scission `s01`/`s16` est propre : deux tranches livrables, deux jeux de tests, et les
permissions réelles (AC2, AC5) atterrissent dans celle qui les porte. Le gel des montants
à la création du devis, vu des deux côtés (`s06` AC4 et la dernière note de `s16`), est
l'invariant le mieux tenu du découpage. Restent également posés : l'exclusion des prix
d'achat et de la marge du PDF client (`s07` AC2), la non-écrasure des prix de vente à
l'import (`s11` AC6), l'atomicité de l'import (`s11` AC5), la lecture sans effet de bord
et l'absence d'outil d'administration côté MCP (`s12` AC6/AC8), l'interdiction faite à
l'agent d'envoyer ou d'accepter (`s13` AC3/AC7), l'invalidation du lien précédent (`s14`
AC5), signature et idempotence de la notification (`s15` AC2/AC3).

**Fichiers concernés** : `docs/stories.md` (m1 → `s05`, m2 → `s01`, m3 → `s11`,
m4 → `s07`, m5/m6/m7 → `s16`) et `docs/prd.md` (m8, marqueur de révision). **Aucun de ces
huit points ne bloque le démarrage de `s01`.**

Max severity: minor
Stories ready: yes
