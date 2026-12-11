# ADR 017 — Écrans fonctionnels sans style pour s01 et s02

- Status: accepted
- Date: 2026-12-11
- Scope: story s01-connexion-equipe

## Context

Le pipeline prévoit une phase design par story qui ouvre un nouvel écran, appuyée sur le
design system. Le design system de l'ERP n'existe pas encore : il est l'objet du cours
DS-06. s01 (connexion, accueil) et s02 (clients) ouvrent pourtant les premiers écrans, et
attendre le design system bloquerait le socle (session, cloisonnement) dont toutes les
stories suivantes dépendent.

## Decision

**Pas de phase design pour s01 et s02.** Leurs écrans sont fonctionnels et sans style :
HTML sémantique, labels reliés, erreurs annoncées (règle `formulaires-accessibles`),
`data-testid` pour l'e2e, aucune classe, aucune bibliothèque d'interface. Ils sont habillés
au cours DS-06, quand le design system existe.

## Considered options

- **Design system d'abord, puis s01** — écarté : le socle d'authentification attendrait un
  chantier visuel sans lien avec ses règles, et toutes les stories après lui aussi.
- **Style provisoire écrit à la main** — écarté : il inventerait des composants et des
  jetons hors du design system (interdit par la méthode) et serait jeté au cours DS-06.

## Consequences

Plus simple : s01 et s02 livrent leurs règles (session, cloisonnement, CRUD) sans attendre.

Plus difficile : les deux écrans sont repris au cours DS-06 ; les `data-testid` et les rôles
accessibles restent stables pour que l'e2e ne casse pas à l'habillage.

À surveiller : aucune autre story ne s'appuie sur cette exception ; à partir de s03, un
nouvel écran passe par la phase design.
