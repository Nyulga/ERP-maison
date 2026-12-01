# Stories Review — ERP maison

**Revue n°7**, le 2026-12-01, déléguée à un sous-agent en contexte neuf
(`stories-reviewer`, Opus, effort élevé), sur `dev` à `42f8496`. Elle fait suite aux
corrections des 4 majeurs de la revue n°6. Le relecteur n'a pas lu la revue précédente et
n'a rien modifié.

Sources relues :
- `docs/prd.md`, **révision 3** (2026-12-01).
- `docs/stories.md`, qui déclare partir de la révision 3 du PRD.
- `templates/stories-review-checklist.md`.
- Intents : aucun. `docs/intents/` n'existe pas, ce qui est cohérent avec un premier
  cadrage : aucune source manquante.

Chaque problème est classé critique, majeur ou mineur.

## Couverture du périmètre

| Fonctionnalité du PRD | Couverte par | OK ? |
|---|---|---|
| 1. Authentification et rôles de bureau : connexion, session, séparation des entreprises, création d'un membre, rôle, désactivation, réglages, dernier chef d'entreprise protégé | s01, s16 | ✅ (quelques défauts dans s16, voir les problèmes) |
| 2. Clients : formulaire, enregistrement, liste, recherche | s02 | ✅ |
| 3. Chantiers : client, adresse, période, formulaire, liste | s03 | ✅ |
| 4. Catalogue produits et stock : quantités, entrées et sorties tracées, comparaison au stock, prix de vente saisis, prix d'achat importés ou saisis | s04, s09, s10, s11 | ✅ |
| 5. Bibliothèque d'ouvrages types : composition, duplication | s05 | ✅ |
| 6. Devis depuis un ouvrage type : quantités, ligne libre, matériel et main d'œuvre, une seule TVA, TTC, marge, 4 états, comptage envoyés et acceptés, taux tirés des réglages | s06, s08, s10, s01 (AC6), s16 (AC4) | ✅ |
| 7. PDF du devis et envoi par mail | s07 | ✅ |
| 8. Serveur MCP : lecture des 6 domaines, écriture limitée au chantier et au devis brouillon, accès selon le rôle, aucun outil d'administration, jeton révocable, jeton d'un membre désactivé refusé, trace de chaque action | s12, s13 | ✅ |
| 9. Encaissement par lien de paiement : lien, notification vérifiée, rapprochement avec le devis | s14, s15 | ✅ |
| 10. Import d'un fichier de tarifs **CSV** : correspondance des références, création des produits absents, rejet des lignes illisibles, rapport | s11 | ✅ |

- [x] Chaque fonctionnalité du tableau « In scope (core loop) » est livrée par au moins une story.
- [x] Chaque intent lié est accepté et couvert : sans objet, aucun intent n'est lié.

Critères de succès du PRD :
- Les critères 4, 5 et 6 ont une story qui les rend vérifiables : s08 AC4, s13 et s15.
- Les critères 1, 2 et 3 (mise en production, moins de 15 minutes, 10 ouvrages types
  paramétrés) relèvent de la mise en service et de l'usage. Ce n'est pas un trou du
  découpage.

## Périmètre

- [x] Aucune exclusion du PRD n'est modifiée, donc aucun intent n'était nécessaire.
- [x] Aucune story ne déborde du périmètre. Vérifications faites :
  - **Excel :** le CSV seul est retenu (s11).
  - **Écriture par l'agent :** limitée au chantier et au devis brouillon, verrouillée par
    s13 AC7.
  - **Réservation de stock :** absente (note de s10).
  - **Commandes fournisseur :** absentes. Les « quantités à acheter » de s10 ne font
    qu'afficher une liste, et les entrées de stock de s09 sont saisies librement.
  - **Facturation, acompte, remboursement :** absents. s14 encaisse le total TTC d'un devis
    accepté, sans plus.
  - **Rôles de terrain :** aucun n'est créé (s09).
  - **Plusieurs sociétés :** seul le rattachement de chaque donnée à une entreprise est
    prévu (s01 AC4), sans la mécanique d'un service multi-clients.
  - **État « payé » :** prévu par le PRD (fonctionnalité 9 et critère de succès 6).
- Observation, sans gravité : s13 AC1 rattache le chantier à un client **déjà existant**.
  Le critère de succès 5 dit « sans ouvrir l'ERP », alors que le PRD interdit à l'agent de
  créer un client. Le découpage applique correctement le PRD : la tension vient du PRD
  lui-même, pas des stories.

## Qualité des stories

- [x] Chaque story apporte une valeur visible de bout en bout. Aucune n'est une simple
  couche technique.
- [~] La plupart des critères d'acceptation peuvent devenir des tests. Quelques exceptions,
  voir les problèmes (s13 AC4 et AC6, s07 AC1, s16 AC6).
- [x] Chaque story a des notes pour l'agent. Elles ne citent aucun fichier, et c'est voulu :
  la stack n'est pas encore choisie.
- [x] Chaque story a une note de complexité. Aucune n'est à 5. Les sept stories notées 4
  (s01, s07, s12, s13, s14, s15, s16) expliquent chacune leur risque.

## La liste dans son ensemble

- [~] L'ordre de livraison annoncé dans le préambule est faisable : s01, s16, s02 à s15. Il
  n'y a pas de boucle entre les dépendances. Mais les dépendances déclarées sont
  incomplètes, et s16 est placée en fin de fichier. Voir le problème majeur n°2.
- [x] Les ids suivent le format `s<numéro>-<slug>` et sont uniques (s01 à s16).
- [x] Aucune story ne fait doublon avec une autre. Les paires qui se ressemblent se
  complètent : s01 AC6 crée les réglages, s16 AC4 permet de les modifier ; s14 AC3 et s15
  AC5 portent sur des états différents ; s06 AC7 et s11 AC8 vérifient la même règle,
  déclenchée par deux actions différentes ; s15 AC6 ajoute un état au filtre de s08 AC3.
- Les décomptes du préambule sont exacts : 16 stories, 3 notées 2, 6 notées 3, 7 notées 4.

## Problèmes

**Majeurs**

1. **majeur — s16 — La désactivation d'un membre est mal décrite, et la règle « jamais sans
   chef d'entreprise actif » du PRD n'est pas garantie.**
   - **(a) Session en cours.** AC6 empêche seulement de *se connecter*. Un membre désactivé
     qui a déjà une session ouverte garde l'accès à l'ERP. Pourtant, son jeton MCP est coupé
     « dès la requête suivante » (s12 AC9), et un changement de rôle s'applique aussi « dès
     la requête suivante » (s16 AC3). Il manque un critère du type : « la session en cours
     d'un membre désactivé est refusée dès sa requête suivante ».
   - **(b) Qui a le droit de désactiver.** AC2 et AC5 refusent côté serveur la création de
     membre, le changement de rôle et les réglages aux non-chefs, mais **pas la
     désactivation**. Le préambule « Rôles et acteurs » l'oublie aussi dans la liste des
     actions d'administration. De plus, AC7 ne protège le dernier chef que contre sa
     *propre* désactivation. Rien ne teste donc qu'une secrétaire ou un chargé d'affaire ne
     peut pas désactiver le seul chef d'entreprise — exactement la situation que le PRD
     interdit.

2. **majeur — liste — Des dépendances ne sont pas déclarées, alors que s16 est écrite après
   les stories qui en ont besoin.**
   - s06 AC7 demande de modifier le taux horaire et le taux de TVA. Seule s16 le permet,
     mais s06 ne déclare que `s03, s05`.
   - s12 AC9 utilise la désactivation de s16 AC6, mais s12 ne déclare pas s16.
   - s11 AC8 a besoin qu'un devis existe (s06), mais s11 ne déclare que `s04`.
   - L'ordre du préambule rend l'ensemble faisable, donc ce n'est pas critique. Mais si la
     chaîne d'outils suit l'ordre du fichier ou se fie aux seules dépendances déclarées, s06
     et s12 passeront avant s16, et leurs AC7 et AC9 dépendraient d'un travail pas encore
     fait.

**Mineurs**

3. **mineur — s13 AC4 — Le test n'a pas d'objet.** L'agent « ne peut pas modifier un devis
   déjà envoyé », mais AC7 limite l'écriture à deux outils : créer un chantier, préparer un
   devis brouillon. Si aucun outil de modification n'existe, ce critère est vrai d'avance.
   S'il en existe un, AC7 doit le nommer.
4. **mineur — s13 AC6 — Le test est flou.** On ne sait pas quelle écriture peut être
   « refusée pour cause de droits », puisque tous les rôles de bureau peuvent écrire
   chantiers et devis. Un chantier sans devis est un état normal entre AC1 et AC2. Préciser
   le cas visé, par exemple un client ou un ouvrage type d'une autre entreprise.
5. **mineur — s08, s06, s14, s15 — Le cycle de vie du devis est incomplet pour les
   humains.** Aucun critère ne dit si un devis *envoyé* ou *accepté* reste modifiable dans
   l'application (la règle n'existe que pour l'agent, s13 AC4), ni si un devis accepté peut
   repasser à refusé ou l'inverse. Le montant du lien de paiement (s14 AC1) et la détection
   d'un écart (s15 AC4) reposent donc sur un total qui pourrait encore changer.
6. **mineur — s07 AC1 — Le contenu « l'entreprise » du PDF n'est pas défini** : ni quels
   renseignements (nom, adresse, coordonnées), ni d'où ils viennent (s01 AC6 et s16 AC4 ne
   parlent que des deux taux).
7. **mineur — s14 — L'échec de l'envoi du mail du lien n'est pas traité.** AC4 couvre
   l'échec du prestataire de paiement, pas le cas où le lien est créé et le mail ne part
   pas. Rien ne dit si la date d'envoi du lien (AC2) est alors enregistrée.
8. **mineur — s10 AC1 — Les lignes libres ne sont pas traitées** dans la comparaison au
   stock, alors qu'elles ne correspondent à aucun produit du catalogue.
9. **mineur — s16 AC6 — « aucune des données qu'il a créées » ne peut pas vraiment être
   testé** quand s16 est livrée en deuxième : aucune donnée métier n'existe encore, et
   aucune story suivante ne revérifie ce point.
10. **mineur — s11 — Prix négatif non traité.** AC3 rejette une référence vide ou un prix non
    numérique, mais pas un prix négatif, que s04 AC3 refuse à la saisie.
11. **mineur — s08 (notes) et préambule — Le texte en dit trop.** « Le signal devient
    mesurable à s08 » : s08 ne compte que les devis envoyés depuis l'ERP. Le critère 4
    demande aussi le nombre total de devis envoyés, y compris par l'ancien logiciel, qui
    n'existe pas dans l'ERP. Le PRD dit seulement que ce comptage « sert la mesure ».
12. **mineur — s01 (notes) — Formulation ambiguë.** « qui note la feature 4 pour cette
    raison » peut se lire comme la fonctionnalité n°4 (Catalogue et stock) ; le sens voulu
    est « qui note cette fonctionnalité (la n°1) à 4 ».

## Verdict

Aucun problème critique : les 10 fonctionnalités du PRD sont couvertes, rien ne déborde du
périmètre et l'ordre de livraison annoncé est faisable. Il reste 2 problèmes majeurs : les
trous de sécurité de la désactivation dans s16, et les dépendances non déclarées vers s16
et s06. Le relecteur recommande de les corriger dans `docs/stories.md` avant
`/ztp-architect`. Les 10 problèmes mineurs sont des précisions de critères et de
formulation.

Max severity: major
Stories ready: yes
