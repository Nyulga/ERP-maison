# Stories Review — ERP maison

**Revue n°5**, le 2026-12-01, déléguée à un sous-agent en contexte neuf
(`stories-reviewer`), distinct des relecteurs des revues n°1 à n°4. Le relecteur n'a ni
shell ni git : les SHA et l'historique des tours précédents sont du **contexte, pas une
preuve**. Tout ce qui suit est vérifié dans le contenu des fichiers.

> Les revues précédentes ne sont pas écrasées sans trace : revue n°1
> (`Max severity: critical`) au commit `43f3a95`, revue n°2 (`major`) au commit `56b7304`,
> revue n°3 (`minor`, `ready: yes`) au commit `064e6ed`, revue n°4 (`minor`, `ready: yes`)
> au commit `c376f89`. Leurs constats ont été corrigés en `473eee9`, `802145a`, `4297559`,
> puis par la correction qui précède cette revue.

**Sources revues**

- `docs/prd.md` — en-tête « **Révision 2** — 2026-12-01 », historique de révisions présent.
  Les trois resserrements annoncés ont été vérifiés dans le corps : CSV seul (feature 10 +
  exclusion « Lecture d'un classeur Excel »), écriture MCP réduite au chemin du critère 5
  (feature 8 + exclusion « Écriture par l'agent »), TVA unique / total TTC / réglages
  d'entreprise (features 1 et 6). Périmètre : 10 features, aucune à 5, quatre à 4.
- `docs/stories.md` — en-tête « `docs/prd.md` **révision 2** », 16 stories `s01` → `s16`,
  toutes `Source: docs/prd.md`.
- `templates/stories-review-checklist.md`.
- **Aucun intent lié** : `docs/intents/` n'existe pas — constaté par recherche sur
  `docs/**/*`, qui ne retourne que `brief.md`, `chiffrage.md`, `lots.md`, `prd.md`,
  `stories.md`, `reviews/stories.md`. Périmètre approuvé = **PRD révision 2 seul**, aucun
  export tracker à exiger, aucun pointeur invoqué comme approbation.
- `docs/reviews/stories.md` (revue n°4) lu comme contexte uniquement. `docs/chiffrage.md`
  et `docs/lots.md` consultés **uniquement** pour vérifier que le découpage ne leur
  emprunte rien : aucune story ne porte de périmètre absent du PRD, et le score de `s08` a
  été relevé à 3 alors que `chiffrage.md` le tarife encore 2 — la note suit l'échelle, pas
  le prix.

## Perimeter coverage

| PRD feature (In scope core loop) | Portée par | OK ? |
|---|---|---|
| Authentification et rôles de bureau (4) — accès, session, cloisonnement + administration (membre, rôle, réglages) | `s01` AC1–AC5 (accès, session, cloisonnement serveur) + AC6 (socle d'installation) · `s16` AC1/AC3 (membre, rôle), AC4 (réglages), AC2/AC5 (refus côté serveur) | ✅ |
| Clients (2) | `s02` AC1–AC4 (formulaire, persistance, liste, recherche) | ✅ |
| Chantiers (2) | `s03` AC1–AC4 (client, adresse, période, liste, fiche) | ✅ |
| Catalogue produits et stock (3) | `s04` (existence, références uniques, prix) · `s09` (quantité, entrées/sorties tracées qui/quand/chantier, historique) · `s10` (confrontation au stock disponible) · `s11` (prix d'achat alimentés) | ✅ |
| Bibliothèque d'ouvrages types (3) | `s05` AC1–AC5 (nomenclature, temps de pose, composition, duplication indépendante) | ✅ |
| Devis depuis ouvrage type, relié au stock, avec marge (3) | `s06` (ouvrage, quantités, ligne libre, TVA unique → TTC, marge, brouillon) · `s10` (stock) · `s07` AC3 (état envoyé) · `s08` (accepté/refusé + comptage période AC4) | ✅ |
| PDF du devis et envoi par mail (4) | `s07` AC1–AC5 | ✅ |
| Serveur MCP sur les domaines de l'ERP (4) | `s12` AC1 (les six domaines en lecture, quantités de stock incluses), AC7 (jeton montré une fois), AC3 (révocation immédiate), AC5 (trace), AC8 (aucun outil d'admin) · `s13` AC1/AC2/AC7 (écriture = chantier + devis brouillon, et rien d'autre) | ✅ |
| Encaissement d'un devis accepté par lien de paiement (4) | `s14` (lien sur devis accepté, montant dérivé du TTC, échec, unicité) · `s15` (signature, idempotence, écart de montant, état payé) | ✅ |
| Catalogue fournisseur par import CSV (3) | `s11` AC1–AC7 (correspondance, création, rejet de ligne, rapport, atomicité, prix de vente préservés) | ✅ |

Critères de succès : n°4 → `s08` AC4 (l'instrument de mesure) · n°5 → `s13` · n°6 → `s14`
+ `s15` AC1 (« devis marqué payé sans intervention manuelle sur le statut »). Les n°1, 2 et
3 sont de livraison et d'usage : ils ne demandent aucune story supplémentaire.

- [x] Chaque feature du tableau « In scope (core loop) » est portée par au moins une story
- [x] Aucun intent lié ; absence de `docs/intents/` constatée par recherche, aucune source
  canonique inaccessible invoquée

## Scope

- [x] Aucune exclusion du PRD réintroduite
- [x] Aucune story ne dépasse le périmètre

Vérifié ligne à ligne sur les exclusions qui *ressemblent* à une fuite : l'entrée de stock
(`s09` AC2) n'est pas la « réception en stock » exclue — celle-là est une étape de commande
fournisseur, et la feature 4 inscrit nommément « entrées et sorties tracées » ; `s14`
n'ouvre aucun espace client (le client clique un lien, il ne se connecte à rien) ; `s11`
tient le CSV seul et écarte explicitement le classeur Excel ; `s13` AC7 referme l'écriture
agent sur clients, catalogue, ouvrages types et stock, exactement comme l'exclusion
« Intelligence artificielle » ; `s09` ne crée aucun rôle terrain et reste en saisie
manuelle (pas de scan) ; `s06` applique un taux de TVA unique, sans facturation ni
autoliquidation ; le temps de pose de `s05` est une estimation de modèle, pas du pointage
d'heures, et la marge de `s06` est par devis, pas par chantier ; `s15` AC4 signale un écart
de montant sans ouvrir ni remboursement ni échéancier ; `s16` reste mono-entreprise, sans
inscription en ligne.

Additions non littéralement promises par le texte du PRD : désactivation d'un membre
(`s16` AC6), garde-fou du dernier chef d'entreprise actif (`s16` AC7), signalement des
produits incomplets (`s11` AC7). Les trois tiennent à l'intérieur de leur feature et ne
contredisent aucune exclusion ; deux sont revendiquées comme des ajouts dans les notes, la
troisième non (voir n2).

## Story quality

- [x] 16 tranches de bout en bout, aucune couche technique déguisée (`s12` elle-même livre
  une valeur utilisable : jeton créé dans l'application, agent branché, données lues)
- [x] Chaque critère est transformable en test, cas négatif explicite partout (`s01`
  AC2/AC4, `s03` AC2/AC3, `s04` AC2/AC3, `s05` AC3, `s07` AC4/AC5, `s08` AC2, `s09` AC4,
  `s11` AC5, `s12` AC2, `s13` AC3/AC6, `s14` AC3/AC4, `s15` AC2/AC5, `s16` AC2/AC5/AC7).
  Aucune story ne dépasse 8 critères — le budget de 25 tests n'est menacé nulle part
- [x] Agentic notes présentes et utiles sur les 16 stories, sans nom de fichier ni de
  framework — correct avant `/ztp-architect`
- [x] Aucune note 5. **Décompte de l'en-tête recompté story par story** : 2 → `s02`,
  `s03`, `s04` (trois) ; 3 → `s05`, `s06`, `s08`, `s09`, `s10`, `s11` (six) ; 4 → `s01`,
  `s07`, `s12`, `s13`, `s14`, `s15`, `s16` (sept). Total 16 : la distribution annoncée est
  **exacte**
- [x] Les sept notes 4 énoncent leur risque en tête de notes : socle de sécurité (`s01`),
  première dépendance externe (`s07`), porte d'entrée sur les données (`s12`), décision
  d'IA partant chez un client (`s13`), paiement (`s14`), message non vérifié (`s15`),
  frontière de rôle (`s16`)
- [x] Chaque note suit le signal de l'échelle du PRD. `s08` relevé à 3 est justifié et
  vérifiable : quatre états, une transition interdite refusée côté serveur (AC2), un
  comptage agrégé sur une période (AC4) — c'est « logique métier / plusieurs états », pas
  « formulaire + persistance + liste ». Sa note ne reflète pas son prix : `chiffrage.md` le
  tarife encore comme un 2

## The list as a whole

- [x] Ordre exécutable dans les deux lectures (ordre du fichier et ordre de livraison
  annoncé) : `s01` ∅ · `s02`→`s01` · `s03`→`s02` · `s04`→`s01` · `s05`→`s04`
  · `s06`→`s03`,`s05` · `s07`→`s06`,`s02` · `s08`→`s07` · `s09`→`s04`,`s03`
  · `s10`→`s06`,`s09` · `s11`→`s04` · `s12`→`s05`,`s06`,`s09` · `s13`→`s12`,`s08`
  · `s14`→`s07`,`s08` · `s15`→`s14` · `s16`→`s01`. Aucun cycle, aucune dépendance vers
  l'aval. `s16` livrée en deuxième ne dépend que de `s01`, et sa note ferme le piège de
  l'invitation par mail (`s07` n'existe pas encore)
- [x] Ids `s<number>-<slug>` : 16 ids uniques, courts, stables
- [x] Aucun chevauchement. `s01`/`s16` = accès vs administration · `s04`/`s09`/`s11` =
  existence vs quantité vs alimentation des prix · `s06`/`s10` = montants figés vs
  information de disponibilité · `s07`/`s14` = mail du devis vs mail du lien de paiement
  · `s08`/`s15` = accepté/refusé vs payé. `s15` AC5 et AC6 étendent des règles de `s14` et
  `s08` parce que l'état « payé » n'existe qu'ici : c'est une extension ordonnée, pas un
  doublon

**Les quatre mineurs de la revue n°4 sont traités**, vérifiés un par un dans le texte :
n1 → `s14` AC2 dit désormais « date d'envoi du **lien de paiement** », et nomme l'invariant
à ne pas casser (`s07` AC3, qui sert `s08` AC4) ; n2 → `s16` AC6 énonce l'invariant sans
nommer d'objet à venir (« sans supprimer le membre ni aucune des données qu'il a créées ») ;
n3 → `s15` AC6 raccorde « payé » au filtre de `s08` AC3 ; n4 → la phrase des notes de `s13`
est réparée et se lit d'une traite.

## Findings

**minor (n1) — `docs/stories.md` se contredit sur le moment où le signal d'hypothèse
devient mesurable.** L'en-tête corrigé dit : « `s07` rend les devis envoyés *existants*,
`s08` les rend *comptés*, donc le signal devient mesurable à `s08` ». Les notes de `s07`
disent encore : « Une fois cette story livrée, le signal d'hypothèse du PRD devient
mesurable ». La correction a été portée à l'en-tête, pas à la story. Aucune conséquence sur
l'exécution — `s08` AC4 est bien l'instrument — mais un agent qui lit `s07` seule croira la
mesure acquise sans `s08`. Le correctif est une demi-ligne dans les notes de `s07`.

**minor (n2) — `s16` AC7 est un ajout au texte de la feature 1 qui, contrairement à AC6,
n'est pas revendiqué comme tel.** Le fichier s'est donné une règle et la tient ailleurs :
AC6 déclare « va au-delà du texte de la feature 1 du PRD […] c'est un ajout assumé », et
`s11` AC7 fait pareil dans ses notes. Le garde-fou du dernier chef d'entreprise actif
(`s16` AC7) n'apparaît dans aucune note. Ce n'est pas une fuite de périmètre — refuser
qu'une frontière d'administration se détruise elle-même reste à l'intérieur de « créer un
membre, lui attribuer un rôle » — mais la traçabilité de l'écart au PRD manque, et c'est
exactement ce que la revue n°3 avait demandé pour les deux autres.

**Sous le seuil, sans action attendue**

- Les notes de `s06` citent `s11` AC7 (produits importés sans prix de vente) alors que
  `s11` est livrée plus tard. Ce n'est pas une référence avant : `s06` ne dépend pas de
  `s11`, AC3 est testable seule, et cet avertissement a été ajouté à la demande de la
  revue n°3.
- Les notes de `s16` illustrent encore AC6 par « ses devis et ses mouvements de stock
  restent attribués ». C'est une note, pas un critère : le critère, lui, est désormais
  testable dès la livraison.
- L'en-tête de révision du **PRD** annonce « deux ajouts assumés » puis en énumère quatre
  objets. Défaut du PRD, pas du découpage.
- `docs/chiffrage.md` tarife `s08` sur une complexité 2, devenue 3 dans le découpage.
  Document commercial hors artefacts du pipeline : à l'auteur de décider s'il le
  resynchronise, cela ne touche pas le périmètre.

## Ce qui est juste, et à ne pas casser en corrigeant

Le gel des montants à la création du devis reste l'invariant le mieux tenu du fichier, vu
des quatre côtés (`s06` AC4, `s10` AC5, dernière note de `s16`, note « figer ses prix » de
`s06`). `s01` AC6 maintient l'ordre du fichier exécutable autant que l'ordre de livraison :
les deux réglages existent dès l'installation, donc `s06` ne dépend pas de `s16`. Restent
posés : l'exclusion des prix d'achat et de la marge du PDF client (`s07` AC2), la
non-écrasure des prix de vente à l'import (`s11` AC6) et son atomicité (AC5), la lecture
sans effet de bord et l'absence totale d'outil d'administration côté MCP (`s12` AC6/AC8),
l'interdiction faite à l'agent d'envoyer ou d'accepter (`s13` AC3/AC7), l'invalidation du
lien précédent (`s14` AC5), signature et idempotence de la notification (`s15` AC2/AC3).

**Fichier concerné par les deux mineurs** : `docs/stories.md` seul — n1 → notes de `s07`,
n2 → notes de `s16`. Aucun des deux ne bloque le démarrage de `s01` ni l'ordre de
livraison.

Max severity: minor
Stories ready: yes
