# Stories Review — ERP maison

**Revue n°6**, le 2026-12-01, déléguée à un sous-agent en contexte neuf
(`stories-reviewer`, Opus, effort élevé), sur `dev` à `d695f04`. Elle fait suite au commit
`df2d1eb`, qui a modifié `docs/stories.md` après la revue n°5 : le « yes » de la revue n°5
ne valait donc plus. Le relecteur n'a pas lu la revue précédente.

Sources examinées :
- `docs/prd.md`, **révision 2** (2026-12-01).
- `docs/stories.md` : 16 stories, qui déclarent toutes `Source: docs/prd.md` (révision 2).
- `templates/stories-review-checklist.md`.
- Intentions : aucune. `docs/intents/` n'existe pas, et aucune story ne renvoie à une
  intention. Aucune source ne manque.

Chaque problème est classé critique, majeur ou mineur.

## Couverture du périmètre

| Fonctionnalité du PRD | Couverte par | OK ? |
|---|---|---|
| 1. Authentification et rôles de bureau (connexion, session, séparation des données par entreprise, administration réservée au chef, réglages taux horaire et TVA) | s01, s16 | ✅ |
| 2. Clients (formulaire, enregistrement, liste, recherche) | s02 | ✅ |
| 3. Chantiers (client, adresse, période, formulaire, liste) | s03 | ✅ |
| 4. Catalogue produits et stock (quantités, entrées et sorties tracées « qui, quand, quel chantier », comparaison avec le stock, prix de vente saisis à la main, prix d'achat importés ou saisis) | s04, s09, s10, s11 | ✅ |
| 5. Bibliothèque d'ouvrages types (composition, temps de pose, duplication) | s05 | ✅ |
| 6. Devis depuis un ouvrage type (ajuster, ligne libre, comparaison avec le stock, matériel et main d'œuvre, TVA unique, TTC, marge, 4 états, comptage envoyés/acceptés) | s06, s08, s10 | ✅ (voir les points majeurs sur la marge et le figeage des prix) |
| 7. PDF du devis et envoi par mail | s07 | ✅ |
| 8. Serveur MCP : lecture de 6 domaines, écriture limitée à « créer un chantier + préparer un devis brouillon », accès limité à l'utilisateur, jeton révocable, trace de chaque action | s12, s13 | ✅ (avec un trou majeur : le jeton d'un membre désactivé) |
| 9. Encaissement d'un devis accepté par lien de paiement (lien, notification vérifiée, rapprochement avec le devis) | s14, s15 | ✅ |
| 10. Import d'un fichier de tarifs **CSV** (correspondance des références, création des produits absents, rejet des lignes illisibles, rapport) | s11 | ✅ |

Critères de succès qui ne dépendent pas d'une story :
- Critère 4 : son comptage est fourni par s08 AC4.
- Critère 5 : rendu vérifiable par s13.
- Critère 6 : rendu vérifiable par s15.
- Critères 2 et 3 : ils dépendent de l'usage réel, pas d'une story.
- Critère 1 (« en production sur l'instance dédiée en France ») : aucune story ni note ne le
  traite (voir les mineurs).

- [x] Chaque fonctionnalité du tableau « In scope (core loop) » est livrée par au moins une story.
- [x] Chaque intention liée est acceptée et couverte. Sans objet : aucune intention liée.

## Périmètre
- [x] Aucune exclusion du PRD n'est réintroduite. Vérifié notamment : le classeur Excel ;
  l'écriture de l'agent sur les clients, le catalogue, les ouvrages types et le stock ; la
  réservation de stock ; la TVA multiple ; la facturation ; le planning ; les rôles terrain ;
  le scan de code-barres ; l'inscription en ligne.
- [ ] Aucune story ne dépasse le périmètre. **Non** : s16 AC6 (désactiver un membre) est une
  fonctionnalité ajoutée par le découpage lui-même, sans trace dans le PRD (voir les majeurs).

## Qualité des stories
- [x] Chaque story est une tranche livrable de bout en bout, pas une couche technique.
- [ ] Chaque critère d'acceptation (AC) peut devenir un test. **Non** : s06 AC3 (définition
  de la marge) est ambigu, et le figeage des prix est annoncé comme « testé par s06 AC4 »
  alors qu'aucun AC ne le teste.
- [x] Les notes pour l'agent sont présentes et utiles. Quelques imprécisions mineures.
- [x] La complexité est notée. Aucune story à 5. Les 7 stories à 4 (s01, s07, s12, s13, s14,
  s15, s16) décrivent toutes leur risque.

## La liste dans son ensemble
- [x] L'ordre des dépendances est exécutable, vérifié dans l'ordre de livraison annoncé
  (s01, s16, s02→s08, s09→s11, s12→s13, s14→s15) et dans l'ordre du fichier (s16 ne dépend
  que de s01). Aucune boucle et aucune référence vers une story livrée plus tard. Les renvois
  de s05 et s06 vers s16, et de s06 vers s11, sont purement informatifs.
- [x] Les identifiants sont bien formés (`s01-…` à `s16-…`), uniques et stables.
- [x] Pas de chevauchement. Ces paires se complètent sans se recouvrir : s01 AC6 et s16 AC4 ;
  s08 AC3 et s15 AC6 ; s14 AC3 et s15 AC5 ; s06 et s10.

## Problèmes relevés

**Majeurs**

- **majeur — s06** — AC3 ne permet pas d'écrire un test avec une seule valeur attendue.
  « Total de vente moins total des prix d'achat du matériel, en euros et en pourcentage »
  laisse ouvertes trois questions métier que le PO doit trancher, pas `/ztp-plan` :
  - Le total de vente est-il HT ? Inclut-il la main d'œuvre ? Si oui, elle compte comme
    marge pure, puisque aucun coût de main d'œuvre n'existe.
  - Le pourcentage est-il calculé sur le prix de vente (taux de marque) ou sur le coût (taux
    de marge) ? Les deux donnent des chiffres très différents.
  - Quel prix d'achat porte une ligne libre (AC5) ?

  C'est le cœur de l'hypothèse du PRD.
- **majeur — s06 (et s16)** — Le principe « un devis fige ses montants à sa création » est
  attribué à s06 AC4, dans la note de s06 (« un prix catalogue qui bouge […] AC4 est ce
  test ») et dans la note de s16 (« changer le taux horaire ou la TVA ne doit jamais modifier
  un devis déjà créé : s06 AC4 »). Or AC4 ne teste que la modification de l'**ouvrage type**.
  Aucun AC ne vérifie qu'un devis existant reste inchangé quand on modifie un prix du
  catalogue (s04 AC5), quand l'import met à jour les prix d'achat (s11 AC1), ou quand on
  change le taux horaire ou la TVA (s16 AC4). L'import de tarifs peut donc réécrire en
  silence les marges des devis existants sans qu'aucun test échoue.
- **majeur — s12** — Le PRD limite l'accès MCP « à l'utilisateur qui l'a branché ». Or s16,
  livrée avant s12, permet de désactiver un membre (AC6). Aucun AC de s12 n'exige que le
  jeton d'un membre désactivé soit refusé. Un collaborateur parti garderait donc l'accès en
  lecture à toutes les données de l'entreprise par son agent, puis l'accès en écriture avec
  s13.
- **majeur — s16** — Ajouts hors du texte du PRD :
  - AC6 (désactiver un membre) est une fonctionnalité nouvelle. La note la présente comme un
    « ajout assumé », mais le PRD révision 2 ne l'enregistre pas, alors qu'il a justement
    enregistré dans son historique les autres ajouts assumés (TVA, ligne libre, comptage).
  - AC7 (protéger le dernier chef d'entreprise) se défend comme une règle de cohérence de la
    fonctionnalité 1, mais suit la même logique.

  Ce n'est pas une exclusion réintroduite, donc pas un point critique. Mais c'est au PO de
  décider : soit une révision 3 du PRD qui intègre ces ajouts, soit leur retrait.

**Mineurs**

- **mineur — s13** — La note cite « la règle du PRD : l'agent propose, un humain valide ».
  Cette phrase n'existe pas dans le PRD révision 2. Ce que la story impose reste conforme au
  périmètre d'écriture du PRD, mais la citation est fausse.
- **mineur — s13** — AC4 (« ne peut pas modifier un devis déjà envoyé ») suppose qu'un outil
  de modification existe. AC7 en exclut pourtant tout autre outil que la création d'un
  chantier et la préparation d'un devis brouillon. Il faut dire si l'agent peut ajuster un
  brouillon. Sinon, AC4 est toujours vrai et ne teste rien.
- **mineur — s13** — AC6 (« une écriture refusée pour cause de droits ne laisse aucune donnée
  partielle ») ne dit pas quel refus de droits peut survenir sur les deux seuls outils
  d'écriture. La note parle d'« un chantier créé sans son devis » comme d'un état incohérent,
  alors que ce sont deux outils distincts et qu'un chantier sans devis est un cas normal.
- **mineur — s07** — AC1 exige que le PDF contienne « l'entreprise », mais aucune story ne
  définit ces informations (raison sociale, adresse, coordonnées) ni comment on les saisit.
  s01 AC6 ne crée que les deux réglages (taux horaire et TVA). Point à clarifier, sans
  ajouter de périmètre. Question ouverte pour le PO : un devis « assez bon pour partir chez
  le client » a-t-il besoin d'un numéro ?
- **mineur — s06 / s11** — Le piège « produit sans prix de vente → ligne à 0 € envoyée au
  client » est décrit dans les notes, mais aucun AC ne le traite : s06 compte sur l'affichage
  de la marge, s11 AC7 se limite à un signalement au catalogue, s07 n'empêche pas l'envoi. Le
  choix est assumé, mais il n'est vérifié nulle part sur le devis.
- **mineur — s09** — Rien ne précise qu'une « entrée » est une saisie manuelle, sans lien avec
  une commande fournisseur. Le PRD exclut la « réception en stock » liée aux commandes, il
  faut donc l'écrire dans la note. Même remarque pour s10 AC2 (« quantités à acheter ») : ce
  n'est qu'un affichage, pas le début d'une commande.
- **mineur — s08** — AC4 ne dit pas quelle date fait entrer un devis dans la période : la date
  d'envoi pour les envoyés, la date de décision pour les acceptés ?
- **mineur — s12** — AC5 : « l'enregistrement est consultable », mais par qui ? Le
  propriétaire du jeton, le chef d'entreprise ?
- **mineur — s16** — La note justifie la désactivation par des « données déjà facturées au
  client », alors que la facturation est hors périmètre. Formulation à corriger.
- **mineur — couverture** — Aucune story ni note ne précise où se traite la mise en
  production sur l'instance hébergée en France (critère de succès 1). À confirmer comme
  relevant de l'architecture ou de la livraison, et non d'une story manquante.

## Verdict

Les 10 fonctionnalités du PRD sont couvertes, l'ordre est exécutable et aucune exclusion ne
revient. Il reste quatre défauts majeurs. Deux portent sur le cœur de l'hypothèse : la
définition de la marge, et le figeage des prix sans test. Les deux autres concernent la
sécurité et le périmètre : le jeton MCP d'un membre désactivé, et la désactivation ajoutée
sans décision du PRD. Il n'y a aucun point critique, donc la règle n'impose pas le « non ».
La réponse est quand même non : ces points se corrigent par quelques lignes dans
`docs/stories.md` (et une décision du PO pour s16), et ce sera plus coûteux de les laisser
passer à la recherche puis au plan.

Max severity: major
Stories ready: no
