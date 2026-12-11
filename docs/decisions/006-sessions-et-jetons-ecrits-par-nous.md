# ADR 006 — Sessions et jetons MCP : écrits par nous, sur des briques cryptographiques éprouvées

- Status: accepted
- Date: 2026-12-11
- Scope: framing

## Context

L'ADR 001 fixe le mécanisme : session gardée en base et relue à chaque requête, jetons
MCP opaques stockés hachés, coupure immédiate à la déconnexion, à la révocation et à la
désactivation. Il reste à choisir **qui écrit ce code** : une bibliothèque
d'authentification, ou nous, sur des briques de base.

Ce qui pèse :
- l'ADR 002 met le rôle et l'entreprise dans **notre** couche commune ;
- `choix.md`, ORM : « peu de magie », un relecteur doit voir ce qui part en base ;
- il n'y a ni inscription, ni mot de passe oublié, ni connexion par Google : le besoin se
  limite à un identifiant, un mot de passe, des sessions et des jetons.

## Decision

**Sessions et jetons écrits dans la couche commune**, en suivant la méthode publiée par
le projet Lucia (lucia-auth.com), qui sert aujourd'hui de guide de référence :

- mot de passe haché avec **argon2id** (`@node-rs/argon2`) ;
- session et jeton MCP : une valeur tirée au hasard, dont seule l'**empreinte SHA-256**
  est stockée en base (`@oslojs/crypto`, `@oslojs/encoding`) ;
- cookie de session `HttpOnly`, `Secure`, `SameSite=Lax` ;
- à chaque requête : session ou jeton retrouvé en base, membre actif vérifié, puis
  entreprise et rôle transmis aux fonctions métier.

Ce code est livré par s01 (sessions), s16 (désactivation) et s12 (jetons), pas par la
fondation.

## Considered options

- **Écrit par nous sur argon2 + oslo** — retenu : environ 150 lignes lisibles, tout dans
  notre schéma, et la coupure immédiate de l'ADR 001 est une simple suppression en base.
- **Better Auth** — écarté parce qu'il apporte ses propres tables et ses propres rôles,
  qui recouvrent le RBAC de l'ADR 002, et parce que les jetons MCP seraient de toute
  façon à adapter. Ce qu'on perd en l'écartant : une bibliothèque maintenue, et une
  limitation des essais de mot de passe déjà faite.
- **Auth.js (NextAuth)** — écarté parce qu'il est pensé pour les fournisseurs externes,
  que l'ADR 001 écarte, et que la connexion par mot de passe y est volontairement
  limitée.
- **Lucia (bibliothèque)** — écarté parce que la bibliothèque n'est plus maintenue :
  ses auteurs recommandent de suivre son guide, ce que fait l'option retenue.

## Consequences

Plus simple :
- un seul mécanisme pour la déconnexion, la révocation et la désactivation ;
- les tests de sécurité (s01 AC2 à AC5, s12 AC2/AC3/AC9, s16 AC8) touchent directement
  notre code, sans passer par une bibliothèque.

Plus difficile :
- les erreurs de sécurité sont les nôtres : ce code est relu ligne par ligne en revue.

À surveiller :
- **pas de limitation des essais de mot de passe** : aucune story ne la demande. À ajouter
  par une story si l'appli est exposée à Internet sans autre protection ;
- jamais une valeur de jeton ou de session en clair dans la base ni dans les traces.
