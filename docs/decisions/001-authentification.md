# ADR 001 — Authentification : session côté serveur pour les écrans, jetons opaques pour le MCP

- Status: accepted
- Date: 2026-12-09
- Scope: framing

## Contexte

L'ERP sert une seule entreprise de 3 à 4 utilisateurs de bureau, hébergée en France,
avec un horizon SaaS : chaque donnée porte son entreprise dès le départ (PRD, contrainte
« horizon SaaS »).

Deux portes d'entrée doivent prouver qui appelle :
- **les écrans**, utilisés par les membres du bureau ;
- **le serveur MCP**, appelé par l'agent IA du client, qui tourne **hors** de l'ERP et
  dont on ne contrôle ni le code ni ce qu'il fait des données lues (s12, notes).

Le découpage impose une exigence commune à ces deux portes : **couper un accès doit
prendre effet dès la requête suivante**, pas à la prochaine expiration.

| Critère | Ce que ça exige |
|---|---|
| s01 AC5 | la déconnexion invalide la session : l'ancienne est refusée |
| s16 AC8 | la session déjà ouverte d'un membre désactivé est refusée dès sa requête suivante |
| s12 AC3 | un jeton révoqué est refusé dès la requête suivante |
| s12 AC9 | le jeton d'un membre désactivé est refusé dès la requête suivante |
| s12 AC7 | la valeur d'un jeton n'est montrée qu'une seule fois |
| s01 AC2 | un mot de passe faux ne dit pas si l'identifiant existe |
| s16 | pas d'invitation par e-mail : l'envoi de mails n'existe pas encore quand s16 est livrée |

Il faut décider maintenant, parce que s01 est la première story et que tout le reste
s'appuie dessus.

## Décision

**Écrans** : identifiant + mot de passe. À la connexion, le serveur crée une **session
enregistrée en base** et remet au navigateur une simple référence vers elle. À chaque
requête, le serveur relit la session en base : si elle a été supprimée, ou si son
membre est désactivé, la requête est refusée.

**MCP** : un **jeton opaque** par usage, c'est-à-dire une valeur tirée au hasard qui ne
contient aucune information. Il appartient à un utilisateur, il est stocké **haché** en
base (on garde seulement une empreinte, comme pour un mot de passe), montré une seule
fois à sa création, et révocable depuis la liste des jetons. À chaque appel, le serveur
retrouve le jeton en base et vérifie qu'il n'est pas révoqué et que son membre est actif.

**Création des comptes** : le mot de passe initial est fixé par le chef d'entreprise à la
création du membre et communiqué hors de l'ERP (s16).

Les deux portes aboutissent au même résultat : un utilisateur identifié, avec son
entreprise et son rôle, transmis aux mêmes fonctions métier (voir ADR 002).

## Options considérées

| Option | Coupure immédiate (s01 AC5, s16 AC8, s12 AC3/AC9) | Hébergement en France | Complexité pour 4 utilisateurs | Verdict |
|---|---|---|---|---|
| **Session serveur + jetons opaques** | oui : on supprime la ligne en base | oui : tout reste dans notre base | faible | **retenue** |
| JWT sans état | non : le jeton reste valable jusqu'à son expiration | oui | moyenne | écartée |
| JWT + liste de jetons révoqués | oui, mais on retrouve une lecture en base à chaque requête | oui | plus forte que la session | écartée |
| Fournisseur externe (Google, Microsoft, Auth0…) | dépend du fournisseur, hors de notre main | à vérifier pour chaque fournisseur | dépendance en plus | écartée |
| Invitation par e-mail / lien magique | — | — | — | écartée |

- **JWT sans état** — écarté parce qu'un JWT (un jeton signé que le serveur ne garde
  pas) reste valable jusqu'à son expiration : déconnexion, révocation et désactivation
  ne couperaient rien tout de suite. Contraire à s01 AC5, s16 AC8, s12 AC3 et AC9.
- **JWT + liste de révocation** — écarté parce que pour tenir la coupure immédiate, il
  faut consulter une liste en base à chaque requête : on paie le prix d'une session sans
  en avoir la simplicité.
- **Fournisseur externe** — écarté parce qu'il ajoute un service tiers pour 4
  utilisateurs, que l'hébergement des données en France serait à vérifier, et que la
  coupure immédiate dépendrait de lui. Les membres n'ont pas tous un compte chez le même
  fournisseur.
- **Invitation par e-mail / lien magique** — écarté parce que s16 est livrée avant
  l'envoi de mails (s07) : en dépendre casserait l'ordre de livraison.

## Conséquences

Plus simple :
- couper un accès revient à supprimer ou marquer une ligne en base : déconnexion,
  révocation de jeton et désactivation d'un membre passent par le même mécanisme ;
- tout reste dans notre base, hébergée en France ;
- les tests sont directs : supprimer la session ou le jeton, puis vérifier que la
  requête suivante est refusée.

Plus difficile :
- une lecture en base à chaque requête — sans effet notable à 4 utilisateurs ;
- c'est à nous de bien faire les bases : mot de passe stocké haché, cookie de session
  protégé, message d'erreur identique que l'identifiant existe ou non (s01 AC2).

À surveiller :
- la vérification « membre actif » doit se faire **à chaque requête**, pour les sessions
  comme pour les jetons, pas seulement à la connexion ;
- jamais la valeur d'un jeton en clair dans la base ni dans les traces ;
- la stack, choisie à `/ztp-architect`, doit permettre des sessions en base : c'est un
  critère de choix, pas un détail.
