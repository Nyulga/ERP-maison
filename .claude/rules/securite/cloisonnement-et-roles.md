---
paths:
  - "**/src/modules/**"
  - "**/src/core/**"
  - "**/src/app/**"
---
# Cloisonnement et rôles — l'entreprise et le rôle viennent de la session (ADR 002)

- Chaque lecture et chaque écriture est filtrée par l'entreprise de la **session**, fournie
  par la couche commune ; jamais par un identifiant envoyé par le navigateur ou par l'agent.
- Une opération métier ne reçoit jamais `entrepriseId` dans sa saisie : il vient du
  contexte de session.
- Le rôle est vérifié côté serveur dans **chaque** action serveur et chaque route, avant
  l'appel métier. Masquer un bouton n'est pas une permission.

Anchor: docs/decisions/002-autorisation.md (ancre de code posée par s01)
