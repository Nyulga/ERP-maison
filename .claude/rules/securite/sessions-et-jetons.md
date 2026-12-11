---
paths:
  - "**/src/core/**"
  - "**/src/modules/**"
---
# Sessions et jetons — la connexion, écrite par nous (ADR 001, 006)

Dans `src/modules/`, cette règle ne vaut que pour `src/modules/equipe/`, pas encore créé ;
quand il existe, `**/src/modules/equipe/**` remplace `**/src/modules/**` ci-dessus.

- Mot de passe haché avec **argon2id** ; session et jeton : valeur tirée au hasard, seule
  son empreinte **SHA-256** est stockée.
- Toute comparaison d'un secret ou d'une empreinte se fait en temps constant.
- Cookie de session `HttpOnly`, `Secure`, `SameSite=Lax`.
- Une nouvelle session à chaque connexion ; jamais la reprise d'une session existante.
- Le même message d'échec, que l'identifiant existe ou non.
- Les essais de connexion sont limités : le mécanisme est décidé par la story qui
  l'implémente (s01 ou s16), c'est le manque noté par l'ADR 006.
- À chaque requête, le membre est vérifié actif.

Anchor: docs/decisions/006-sessions-et-jetons-ecrits-par-nous.md (ancre de code posée par s01)
