---
paths:
  - "**/src/modules/**"
---
# Validation et erreurs — un module valide sa saisie et renvoie un résultat typé (ADR 015)

- Le schéma Zod d'une saisie vit dans `<domaine>.validation.ts`, avec des messages en
  français ; il est appelé **par le service**, jamais par l'écran : l'écran et le MCP
  partagent ainsi la même validation.
- Une commande du service renvoie `{ ok: true, valeur }` ou
  `{ ok: false, erreur: { code, message, champs? } }` : saisie invalide (`champs` par
  champ), refus métier, accès refusé.
- Une exception seulement pour l'imprévu (base injoignable, invariant cassé) ; jamais pour
  un refus métier attendu.
- `code` est une constante nommée stable ; `message` est en français et lisible par le
  client.

Anchor: src/modules/clients-chantiers/clients-chantiers.validation.ts, src/modules/clients-chantiers/clients-chantiers.service.ts, src/core/resultat.ts
