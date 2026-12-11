---
paths:
  - "**/src/modules/**"
  - "**/src/core/**"
---
# Montants et dates — la règle la plus importante d'un ERP de devis (ADR 016)

- Un montant est un **entier de centimes** (`number`) ; jamais d'euros à virgule flottante,
  ni en base, ni en calcul. La conversion en euros se fait à l'affichage.
- **Une seule fonction d'arrondi**, à un seul endroit, sert à la TVA et aux totaux ;
  aucun `Math.round` ailleurs sur un montant.
- Une quantité porte son unité explicitement (pièce, mètre, heure…), jamais un nombre nu.
- Une date est stockée en UTC et affichée dans le fuseau `Europe/Paris`.
- Jamais `new Date()` ni `Date.now()` dans un service : l'horloge est injectée, comme le
  repository.

Anchor: docs/decisions/016-regles-securite-tests-qualite.md (ancre de code posée par s06)
