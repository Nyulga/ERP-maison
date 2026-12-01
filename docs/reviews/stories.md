# Stories Review — ERP maison

**Revue n°8**, le 2026-12-01, déléguée à un sous-agent en contexte neuf
(`stories-reviewer`, Opus, effort élevé), sur `dev` à `4863cbb`. Elle fait suite aux
corrections des 2 majeurs de la revue n°7. Le relecteur n'a pas lu la revue précédente et
n'a rien modifié.

Sources relues :
- `docs/prd.md`, **révision 3** (2026-12-01), historique des révisions 1 à 3 compris.
- `docs/stories.md`, qui déclare s'appuyer sur la révision 3 du PRD. C'est cohérent : la
  désactivation d'un membre et la protection du dernier chef d'entreprise y sont reprises.
- `templates/stories-review-checklist.md`.
- Intentions : aucune. `docs/intents/` n'existe pas, et aucune story ne renvoie à une
  intention. Non bloquant : c'est le cadrage initial.

Chaque problème est classé critique, majeur ou mineur.

## Couverture du périmètre

| Fonctionnalité du PRD | Couverte par | OK ? |
|---|---|---|
| 1. Authentification et rôles de bureau : connexion, session, cloisonnement par entreprise, permissions côté serveur | s01 (AC1 à AC5) | ✅ |
| 1. Administration : créer un membre, attribuer un rôle, désactiver sans supprimer, fixer les réglages, ne jamais se retrouver sans chef d'entreprise actif | s16 (AC1 à AC9), et s01 AC6 pour les réglages par défaut | ✅ |
| 2. Clients : formulaire, enregistrement, liste, recherche | s02 | ✅ |
| 3. Chantiers : un client, une adresse, une période, formulaire et liste | s03 | ✅ |
| 4. Catalogue : prix de vente saisis, prix d'achat saisis ou importés | s04, s11 | ✅ |
| 4. Stock : quantités, entrées et sorties tracées (qui, quand, quel chantier) | s09 | ✅ |
| 4. Confrontation d'un devis au stock disponible, sans réservation | s10 | ✅ |
| 5. Bibliothèque d'ouvrages types : nomenclature, temps de pose, composition, duplication | s05 | ✅ |
| 6. Devis : choix de l'ouvrage, quantités ajustables, ligne libre, matériel et main d'œuvre, TVA unique, total TTC, marge, réglages d'entreprise | s06 (et s16 pour les réglages) | ✅ |
| 6. États brouillon, envoyé, accepté, refusé, et comptage des envoyés et acceptés sur une période | s06 AC6, s07 AC3, s08 | ✅ |
| 7. PDF du devis et envoi par mail | s07 | ✅ |
| 8. MCP en lecture sur les 6 domaines, jeton révocable, accès limité à l'utilisateur, aucun outil d'administration, jeton d'un membre désactivé refusé, chaque action tracée | s12 | ✅ |
| 8. MCP en écriture limitée au scénario cible : créer un chantier et préparer un devis brouillon (critère de succès 5) | s13 | ✅ |
| 9. Encaissement : lien de paiement sur un devis accepté, notification vérifiée et rapprochée du devis (critère 6) | s14, s15 | ✅ |
| 10. Import CSV des tarifs : correspondance par référence, création des produits absents, rejet des lignes illisibles, rapport | s11 | ✅ |

- [x] Chaque fonctionnalité du tableau « In scope (core loop) » est livrée par au moins une story.
- [x] Sans objet : aucune intention liée, donc aucune source de tracker à vérifier.

Les critères de succès 1 (mise en production), 2 (devis en moins de 15 minutes) et 3 (au
moins 10 ouvrages types) se mesurent à l'usage ou au déploiement. Ils n'appellent pas de
story, et une story « déployer » serait une couche technique. Le critère 4 est rendu
mesurable par s08 AC4, le critère 5 par s13, le critère 6 par s15.

## Périmètre
- [x] Aucune exclusion du PRD n'est modifiée : aucune story ne les remet en cause, donc
  aucune intention n'est nécessaire.
- [x] Aucune story ne déborde du périmètre. Points vérifiés : CSV seul (s11) ; aucune
  écriture de l'agent sur les clients, le catalogue, les ouvrages types ou le stock (s13
  AC7) ; aucune réservation de stock (s10) ; « quantités à acheter » présentées comme un
  simple affichage (s10) ; entrées de stock libres, sans réception de commande (s09) ; aucun
  rôle terrain (s09) ; une seule TVA (s06) ; encaissement sur le devis et non sur une
  facture (s14).

## Qualité des stories
- [x] Chaque story est une tranche livrable de bout en bout, pas une couche technique. s01
  est mince, mais elle livre un accès réel et affiche les réglages.
- [x] Chaque critère d'acceptation peut devenir un test. Il reste des ambiguïtés mineures
  (voir les constats).
- [x] Les notes pour l'agent sont présentes et utiles. Elles ne nomment aucun fichier, ce qui
  est justifié puisque la technologie n'est pas encore choisie.
- [x] Chaque story a une note de complexité. Aucune n'est à 5, et les sept notées 4 (s01,
  s07, s12, s13, s14, s15, s16) expliquent toutes leur risque. Le décompte annoncé
  (3 + 6 + 7 = 16) est exact.

## La liste dans son ensemble
- [x] L'ordre des dépendances est exécutable : aucun cycle, aucune référence en avant.
  Ordre de livraison : s01, s16, s02 à s15. s06 et s12 dépendent de s16, livrée en
  deuxième ; s11 dépend de s06, s13 de s08, s14 de s07 et s08, s15 de s14. Les renvois vers
  des stories plus tardives se trouvent dans les notes et sont informatifs (s02 vers s07,
  s04 vers s09 et s11, s06 vers s10 et s11) : ce ne sont pas des prérequis.
- [x] Les identifiants sont bien formés (`s<numéro>-<nom-court>`), uniques et stables. s16
  garde son numéro malgré sa place dans la livraison, et c'est expliqué.
- [x] Pas de chevauchement. s01 AC6 crée les réglages par défaut et s16 AC4 les modifie ;
  s06 AC7 et s11 AC8 testent le même principe de prix figés, avec des déclencheurs
  différents ; s15 AC6 complète explicitement le filtre de s08 AC3.

## Constats

- **mineur — s13** — Le contenu de l'outil « préparer un devis brouillon » est ambigu. AC7
  n'expose que deux outils d'écriture : créer un chantier et préparer un brouillon. AC4
  (« un agent ne peut pas modifier un devis déjà envoyé ») suppose pourtant qu'un outil de
  modification existe. Il faut trancher : l'outil crée-t-il seulement le brouillon, ou
  peut-il aussi l'ajuster (quantités, ligne libre) ? Si l'outil ne fait que créer, AC4 est
  vrai d'office et ne teste rien. De même, AC3 refuse des appels qui correspondent à des
  outils jamais exposés.
- **mineur — s13** — La note contredit la structure des critères. La règle « rien de
  partiel » cite « un chantier créé sans son devis » comme incohérent, alors qu'AC1 fait de
  la création d'un chantier seul une opération valide. AC6 (« écriture refusée pour cause
  de droits ») ne dit pas quel refus de droits est visé, alors que tous les rôles de bureau
  peuvent créer chantiers et devis. Le nommer, par exemple un client ou un ouvrage type
  d'une autre entreprise.
- **mineur — s06 / s07 / s08** — Aucune règle ne dit si un humain peut modifier un devis
  **envoyé** ou **accepté**. s06 AC5 permet de modifier les lignes sans condition d'état ;
  seul l'agent en est empêché (s13 AC4). Le devis dans l'ERP peut alors diverger du PDF
  reçu par le client, et le montant du lien de paiement (s14 AC1) dépend de la version
  courante. Une précision est attendue, au minimum dans s07 ou s08.
- **mineur — s07** — AC1 demande que le PDF contienne « l'entreprise », mais aucune story ne
  crée ni ne modifie l'identité de l'entreprise (nom, coordonnées). s01 AC6 ne crée que
  l'entreprise, un compte et deux réglages ; s16 ne modifie que les deux taux. Hypothèse
  implicite à rendre explicite, par exemple dans s01 AC6.
- **mineur — s10** — AC1 ne dit pas comment traiter une ligne libre, qui n'a pas de stock,
  ni un même produit présent sur deux lignes d'un devis.
- **mineur — s12** — AC6 (« l'état des données de l'entreprise est inchangé ») contredit
  AC5, puisque chaque appel écrit une trace. Préciser « données métier, hors journal des
  appels ».
- **mineur — s01** — Formulation ambiguë dans la note « exigence du PRD, qui note la
  feature 4 pour cette raison » : on peut comprendre « la feature n°4 » (le catalogue) au
  lieu de « la feature notée 4 » (l'authentification).

**Observations, sans gravité et sans demande de correction :**
- Le cloisonnement par entreprise n'est testé explicitement que dans s01 AC4, s02 AC4 et
  s12 AC4. Pour les autres stories, il repose sur la contrainte transverse placée en tête
  du fichier. C'est acceptable, mais `/ztp-plan` devra en faire un test dans chaque story.
- Rien ne permet à un membre de changer le mot de passe initial que le chef d'entreprise
  lui a fixé (s16). Le PRD ne le demande pas : l'ajouter serait une décision de périmètre
  du PO, pas un défaut du découpage.

## Verdict
Le découpage couvre les 10 fonctionnalités de la révision 3 du PRD, ne déborde pas des
exclusions, et son ordre de dépendances s'exécute de haut en bas. Les 7 constats sont tous
mineurs et peuvent être corrigés directement dans le markdown.

Max severity: minor
Stories ready: yes
