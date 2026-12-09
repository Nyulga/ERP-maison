# ADR 002 — Autorisation : RBAC simple, vérifié côté serveur, avec cloisonnement par entreprise

- Status: accepted
- Date: 2026-12-09
- Scope: framing

## Contexte

Une fois l'utilisateur identifié (ADR 001), il faut décider ce qu'il a le droit de faire.

Ce que disent le PRD et le découpage :
- **trois rôles de bureau** : chef d'entreprise, chargé d'affaire, secrétaire (PRD,
  *Target users*). Les rôles terrain sont hors périmètre ;
- **aucune action de bureau n'est restreinte par rôle, sauf une** : l'administration —
  créer un membre, changer un rôle, désactiver un membre, régler le taux horaire et le
  taux de TVA — réservée au chef d'entreprise (stories.md, « Rôles et acteurs » ; s16) ;
- **permissions côté serveur, jamais côté interface seule** (PRD, feature 4 ; s01 AC3 ;
  s16 AC2, AC5, AC9) ;
- **aucune donnée d'une autre entreprise**, même en donnant son identifiant directement
  (s01 AC4, s12 AC4) ;
- l'entreprise ne doit **jamais rester sans chef d'entreprise actif** (s16 AC7) ;
- le MCP agit **avec les droits de l'utilisateur** qui a créé le jeton, sans aucun outil
  d'administration (s12 AC8, s13).

| Question | Réponse du périmètre |
|---|---|
| Combien de rôles ? | 3 |
| Combien d'actions réservées ? | 1 famille : l'administration |
| Faut-il des droits par donnée (tel devis à telle personne) ? | non, aucune story ne le demande |
| Faut-il des règles selon le contexte (heure, montant) ? | non |
| Faut-il cloisonner par entreprise ? | oui, partout |

## Décision

**RBAC simple** — les droits dépendent du rôle.

- Chaque membre a un rôle. Une seule règle : les opérations d'administration exigent
  le rôle chef d'entreprise. Tout le reste est ouvert aux trois rôles.
- Les deux vérifications — **le rôle** et **l'entreprise** — vivent dans la couche
  commune (voir la section Architecture de `choix.md`), et toutes les portes (écrans,
  MCP, notification de paiement) passent par elles avant d'appeler une fonction métier.
- **Chaque lecture et chaque écriture est filtrée par l'entreprise** de l'utilisateur,
  y compris quand un identifiant est fourni directement.
- Le rôle est relu **à chaque requête** : un rôle changé s'applique tout de suite
  (s16 AC3).
- Un jeton MCP porte les droits de son utilisateur ; le serveur MCP n'expose aucun outil
  d'administration.
- Garde-fou métier : refuser toute opération qui laisserait l'entreprise sans chef
  d'entreprise actif.

## Options considérées

| Option | Couvre le besoin | Effort | Risque d'erreur | Verdict |
|---|---|---|---|---|
| **RBAC simple** | oui : 3 rôles, 1 règle | faible | faible : une règle, un seul endroit | **retenue** |
| ACL (droits posés sur chaque donnée) | oui, mais bien au-delà | fort | fort : un droit à poser et à tester sur chaque donnée | écartée |
| ABAC (règles qui combinent des attributs) | oui, mais bien au-delà | fort | moyen : un moteur de règles à écrire et à tester | écartée |
| Pas de rôle, juste « connecté ou pas » | non : s16 exige une frontière de rôle | très faible | — | écartée |

- **ACL** — écartée parce qu'une ACL, c'est une liste de droits posée sur chaque donnée
  (« Paul peut lire ce devis »). Aucune story ne restreint une donnée précise : on
  construirait et testerait un mécanisme qui ne sert à rien dans ce périmètre.
- **ABAC** — écartée parce que l'ABAC décide à partir de plusieurs attributs combinés
  (rôle, heure, montant…). Surdimensionné pour une seule règle.
- **Pas de rôle** — écartée parce que s16 exige qu'un chargé d'affaire ou une
  secrétaire soit refusé côté serveur sur l'administration (AC2, AC5, AC9).

## Conséquences

Plus simple :
- une seule règle de rôle, écrite à un seul endroit, facile à lire et à tester ;
- les tests qui comptent sont peu nombreux et clairs : un chargé d'affaire ou une
  secrétaire qui appelle directement une opération d'administration est refusé ;
- si des rôles terrain arrivent plus tard, on ajoute des rôles et des règles au même
  endroit, sans changer de modèle.

Plus difficile :
- si un jour il faut restreindre une donnée précise (par exemple « un chargé d'affaire
  ne voit que ses devis »), il faudra une nouvelle décision, qui remplacera celle-ci.

À surveiller :
- **le vrai risque n'est pas le rôle, c'est le cloisonnement par entreprise** : une
  seule requête oubliée sans filtre suffit à faire fuir des données. Il doit être
  appliqué par la couche commune, pas recopié à la main dans chaque module ;
- une nouvelle route ou un nouvel outil MCP qui contournerait la couche commune ;
- le garde-fou « dernier chef d'entreprise actif » doit couvrir à la fois la
  désactivation et le changement de rôle (s16 AC7).
