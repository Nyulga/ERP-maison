---
paths:
  - "**/src/app/**"
---
# Points d'entrée externes — MCP et notification de paiement (ADR 015, 016)

Cette règle ne vaut que pour `src/app/api/`, pas encore créé ; quand il existe,
`**/src/app/api/**` remplace `**/src/app/**` ci-dessus.

- Authentifier d'abord — jeton MCP, signature du prestataire de paiement — avant de lire
  le corps de la requête pour le métier.
- Une notification se traite de façon idempotente : reçue deux fois, elle n'a d'effet
  qu'une fois.
- Chaque appel est tracé dans le journal (qui, quoi, résultat), sans secret (`journal`).
- Un appelant non authentifié n'apprend rien : réponse minimale, sans détail.

Anchor: docs/decisions/016-regles-securite-tests-qualite.md (ancre de code posée par s12, s15)
