---
paths:
  - "**/src/modules/**"
  - "**/src/core/**"
  - "**/src/app/**"
---
# Cloisonnement et rôles — l'entreprise et le rôle viennent de la session (ADR 002)

- Chaque lecture et chaque écriture est filtrée par l'entreprise de la **session**, fournie
  par `exigerSession()` (`src/assemblage/session.ts`, qui relit la session en base) ;
  jamais par un identifiant envoyé par le navigateur ou par l'agent.
- Toute page ou action qui lit une donnée d'entreprise appelle `exigerSession()` d'abord ;
  un `proxy.ts` n'est jamais la seule vérification (guide Next.js, ADR 018).
- Une opération métier ne reçoit jamais `entrepriseId` dans sa saisie : il vient du
  contexte de session.
- Le rôle est vérifié côté serveur dans **chaque** action serveur et chaque route, avant
  l'appel métier. Masquer un bouton n'est pas une permission.

Anchor: src/assemblage/session.ts, src/modules/equipe/equipe.repository.ts
