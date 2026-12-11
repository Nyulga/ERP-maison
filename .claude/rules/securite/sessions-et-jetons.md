---
paths:
  - "**/src/core/**"
  - "**/src/modules/equipe/**"
  - "**/src/assemblage/session.ts"
---
# Sessions et jetons — la connexion, écrite par nous (ADR 001, 006)

- Mot de passe haché avec **argon2id** ; session et jeton : valeur tirée au hasard, seule
  son empreinte **SHA-256** est stockée.
- Toute comparaison d'un secret ou d'une empreinte se fait en temps constant. La session
  se retrouve par égalité sur l'empreinte SHA-256, clé de la table : aucun secret n'est
  comparé dans notre code ; le mot de passe est vérifié par argon2 (ADR 018).
- Cookie de session `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/` ; l'expiration
  glissante de 8 h vit en base et fait foi (ADR 018).
- Une nouvelle session à chaque connexion ; jamais la reprise d'une session existante.
- Le même message d'échec, que l'identifiant existe ou non.
- Les essais de connexion sont limités (s01 AC7, ADR 018) : 5 échecs sur un même e-mail
  normalisé, existant ou non, le verrouillent 15 minutes, avec le message d'un échec
  ordinaire ; un essai refusé pendant le verrou ne le prolonge pas.
- À chaque requête, le membre est vérifié actif.

Anchor: src/modules/equipe/equipe.connexion.ts, src/core/crypto/jeton.ts, src/assemblage/session.ts
