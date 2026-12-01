# Stories Review — ERP maison

**Revue n°4**, le 2026-12-01, déléguée à un sous-agent en contexte neuf
(`stories-reviewer`), distinct des relecteurs des revues n°1, n°2 et n°3.

> Les revues précédentes ne sont pas écrasées sans trace : revue n°1
> (`Max severity: critical`) au commit `43f3a95`, revue n°2 (`Max severity: major`) au
> commit `56b7304`, revue n°3 (`Max severity: minor`, `ready: yes`) au commit `064e6ed`.
> Leurs constats ont été corrigés en `473eee9`, `802145a` puis `4297559`.

**Sources revues** — identifiées par leur contenu : le relecteur n'a ni shell ni git, donc
les SHA et l'historique des tours précédents sont pris comme contexte, **pas comme
preuve**.

- `docs/prd.md` — en-tête « **Révision 2** — 2026-12-01 », historique des révisions
  présent. Le relecteur a vérifié dans le corps du document les trois resserrements que
  cet en-tête déclare : CSV seul et son exclusion, écriture MCP réduite au chemin du
  critère 5 et son exclusion, TVA unique / TTC / réglages d'entreprise aux features 1 et 6.
- `docs/stories.md` — en-tête « `docs/prd.md` **révision 2** », 16 stories `s01` → `s16`,
  toutes `Source: docs/prd.md`. La particularité de `s16` — écrite en fin de fichier,
  livrée en deuxième, dépendant de `s01` seul — est vérifiée, pas supposée. Correspond au
  commit `4297559`.
- `templates/stories-review-checklist.md`.
- **Aucun intent lié** : `docs/intents/` n'existe pas, constaté par recherche sur
  `docs/**/*` (seuls `brief.md`, `chiffrage.md`, `lots.md`, `prd.md`, `stories.md`,
  `reviews/stories.md`). Périmètre approuvé = PRD révision 2 seul, aucun export tracker à
  exiger.
- `docs/reviews/stories.md` (revue n°3) lu comme contexte.

**Les huit mineurs de la revue n°3 sont traités**, vérifiés un par un : m1 → `s05` pointe
`s01` AC6 et `s16` AC4 ; m2 → `s01` AC6 existe et est testable ; m3 → `s11` AC7 et le point
ajouté dans `s06` ; m4 → `s07` « première des deux dépendances externes » ; m5 → `s16` AC6
revendiqué comme ajout assumé ; m6 → `s16` AC7 ; m7 → note de `s16` sur le mot de passe
initial ; m8 → marqueur de révision du PRD.

## Perimeter coverage

| PRD feature (In scope) | Portée par | OK ? |
|---|---|---|
| Authentification et rôles de bureau (4) | s01 AC1–AC5 (accès, session, cloisonnement) + AC6 (socle d'installation) + s16 AC1/AC3 (membre, rôle), AC4 (réglages) | ✅ |
| Clients (2) | s02 AC1–AC4, recherche incluse | ✅ |
| Chantiers (2) | s03 AC1–AC4 (client, adresse, période, liste) | ✅ |
| Catalogue produits et stock (3) | s04 (existence, prix) + s09 (quantité, entrées/sorties tracées qui/quand/chantier) + s10 (confrontation) + s11 (prix d'achat importés) | ✅ |
| Bibliothèque d'ouvrages types (3) | s05 AC1–AC5 (composition, temps de pose, duplication indépendante) | ✅ |
| Devis depuis ouvrage type, stock, marge (3) | s06 (ouvrage, ligne libre, TVA unique, TTC, marge, brouillon) + s10 (stock) + s07 (envoyé) + s08 (états + comptage AC4) | ✅ |
| PDF du devis et envoi par mail (4) | s07 AC1–AC5 | ✅ |
| Serveur MCP sur les domaines de l'ERP (4) | s12 (6 domaines en lecture AC1, jeton AC7, révocation AC3, trace AC5, aucun outil d'admin AC8) + s13 (écriture = chantier + devis brouillon, AC1/AC2/AC7) | ✅ |
| Encaissement par lien de paiement (4) | s14 (lien, montant dérivé, échec, unicité) + s15 (signature, idempotence, payé) | ✅ |
| Catalogue fournisseur par import CSV (3) | s11 AC1–AC7 | ✅ |

Critères de succès : n°4 → `s08` AC4 · n°5 → `s13` · n°6 → `s15` (l'état « payé » est
explicitement promis par le critère 6 du PRD, ce n'est donc pas une addition). Les n°1, 2
et 3 sont de livraison et d'usage.

- [x] Chaque feature du tableau « In scope (core loop) » est portée par au moins une story
- [x] Aucun intent lié ; absence de `docs/intents/` constatée par recherche, aucun
  pointeur tracker invoqué comme preuve d'approbation

## Scope

- [x] Aucune exclusion du PRD réintroduite
- [x] Aucune story ne dépasse le périmètre

Vérifications menées ligne à ligne sur les exclusions qui *ressemblent* à une fuite :
l'entrée de stock (`s09` AC2) n'est pas la « réception en stock » exclue, qui est une
étape de commande fournisseur — la feature 4 inscrit explicitement « entrées et sorties
tracées » ; le lien de paiement (`s14`) n'ouvre aucun espace client, le client clique un
lien, il ne se connecte à rien ; `s11` tient le CSV seul et écarte nommément le classeur
Excel ; `s13` AC7 referme l'écriture agent sur clients, catalogue, ouvrages types et
stock, exactement comme l'exclusion « Intelligence artificielle » du PRD ; `s09` ne crée
aucun rôle terrain ; `s06` applique un taux de TVA unique et ne touche ni à la
facturation, ni à l'autoliquidation ; le temps de pose de `s05` est une estimation, pas du
pointage d'heures, et la marge de `s06` est par devis, pas par chantier — la rentabilité
par chantier reste dehors.

Les seules additions non littéralement promises — désactivation d'un membre (`s16` AC6),
garde-fou du dernier chef d'entreprise (`s16` AC7), signalement des produits incomplets
(`s11` AC7) — sont revendiquées comme telles dans les notes, tiennent à l'intérieur de
leur feature et ne contredisent aucune exclusion.

## Story quality

- [x] 16 tranches de bout en bout, aucune couche technique
- [x] Chaque critère est transformable en test (cas négatifs explicites partout)
- [x] Agentic notes présentes et utiles sur les 16 stories, sans nom de fichier ni de
  framework — correct avant `/ztp-architect`
- [x] Aucune note 5 ; sept notes 4 (`s01`, `s07`, `s12`, `s13`, `s14`, `s15`, `s16`),
  chacune énonçant son risque en tête de notes — décompte de l'en-tête recompté story par
  story

## The list as a whole

- [x] Ordre exécutable **dans les deux lectures** (ordre de livraison annoncé et ordre du
  fichier) : s01 ∅ · s02→s01 · s03→s02 · s04→s01 · s05→s04 · s06→s03,s05 · s07→s06,s02
  · s08→s07 · s09→s04,s03 · s10→s06,s09 · s11→s04 · s12→s05,s06,s09 · s13→s12,s08
  · s14→s07,s08 · s15→s14 · s16→s01. Aucun cycle, aucune dépendance vers l'aval.
- [x] Ids `s<number>-<slug>`, 16 uniques et stables
- [x] Aucun chevauchement

## Findings

**minor (n1) — `s07` AC3 et `s14` AC2 enregistrent tous deux « la date d'envoi » sur le
devis.** `s07` AC3 : « fait passer le devis de **brouillon** à **envoyé**, avec la date
d'envoi ». `s14` AC2 : « Le lien est envoyé au client par mail, et la date d'envoi est
enregistrée sur le devis ». Deux faits différents, un seul nom, sur le même objet. Un
agent qui exécute `s14` sans relire `s07` peut écraser la date d'envoi du devis — et c'est
elle qui sert le comptage du critère de succès n°4 (`s08` AC4). Le correctif est un mot :
« date d'envoi du lien de paiement ».

**minor (n2) — `s16` AC6 n'est testable qu'à moitié à son créneau de livraison.**
« Désactiver un membre l'empêche de se connecter, **sans supprimer les devis ni les
mouvements de stock qu'il a créés** » : `s16` est livrée en deuxième, or les devis naissent
en `s06` et les mouvements en `s09`. La première moitié du critère est testable tout de
suite, la seconde ne l'est qu'après `s09`. L'ordre reste exécutable (`s16` n'a pas besoin
de ces stories pour être construite), donc ce n'est pas un majeur : formuler l'invariant
sans nommer d'objets à venir — « ne supprime ni le membre ni les données qu'il a créées » —
le rend vérifiable dès la livraison.

**minor (n3) — l'état « payé » de `s15` n'est pas raccordé à la liste filtrable de `s08`
AC3.** `s08` AC3 énumère quatre états (brouillon, envoyé, accepté, refusé) ; `s15` AC1 en
introduit un cinquième sans dire s'il entre dans ce filtre. Rien du PRD n'est trahi — le
critère de succès n°6 demande que le devis soit *marqué* payé, et `s15` AC1 le couvre —
mais un devis encaissé peut rester introuvable dans la liste. Une demi-ligne dans `s15`
suffit.

**minor (n4) — notes de `s13`, phrase abîmée par l'édition.** « …pour un gain que le PRD
ne réclame pas. Son critère de succès 5 ne confie à l'agent qu'un devis **brouillon**. AC3
est le test qui l'impose » : le « Son » a perdu son antécédent et le passage est coupé en
trois lignes irrégulières. Pure forme, aucune conséquence sur l'exécution, mais c'est la
seule note du fichier qui se lit mal.

**Sous le seuil, pour information, sans action attendue** : l'en-tête de `stories.md` dit
que le signal d'hypothèse « devient mesurable » à partir de `s07`, alors que l'instrument
de mesure est `s08` AC4 — `s07` rend les devis envoyés *existants*, `s08` les rend
*comptés*. Et l'en-tête de révision du PRD annonce « deux ajouts assumés » puis en énumère
quatre objets : défaut du PRD, pas du découpage.

## Ce qui est juste, et à ne pas casser en corrigeant

La scission `s01`/`s16` tient : deux tranches livrables, deux jeux de tests, et les seules
permissions réelles du périmètre (`s16` AC2 et AC5, refus **côté serveur**) atterrissent
dans la story qui les porte. Le gel des montants à la création du devis est l'invariant le
mieux tenu du fichier, vu des trois côtés (`s06` AC4, dernière note de `s16`, `s10` AC5).
`s01` AC6 ferme proprement le trou du tour précédent : les deux réglages existent dès
l'installation, donc `s06` ne dépend pas de `s16` et l'ordre du fichier reste exécutable
autant que l'ordre de livraison. Restent également posés : l'exclusion des prix d'achat et
de la marge du PDF client (`s07` AC2), la non-écrasure des prix de vente à l'import (`s11`
AC6) et son atomicité (AC5), la lecture sans effet de bord et l'absence d'outil
d'administration côté MCP (`s12` AC6/AC8), l'interdiction faite à l'agent d'envoyer ou
d'accepter (`s13` AC3/AC7), l'invalidation du lien précédent (`s14` AC5), signature et
idempotence de la notification (`s15` AC2/AC3).

**Fichier concerné par les quatre mineurs** : `docs/stories.md` seul — n1 → `s14` AC2,
n2 → `s16` AC6, n3 → `s15`, n4 → notes de `s13`. **Aucun des quatre ne bloque le démarrage
de `s01` ni l'ordre de livraison.**

Max severity: minor
Stories ready: yes
