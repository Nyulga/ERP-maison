---
paths:
  - "**/src/**/*.test.ts"
  - "**/e2e/**"
---
# Tests par couche — quel test pour quelle couche (ADR 016)

Le quand et le combien sont ceux du skill `testing-doctrine` (tests d'acceptation rouges
puis figés, budget) ; un bug corrigé commence par un test qui le reproduit (`principes`
§6). Où vivent les fichiers : `tests.md`. Ici, la forme de chaque test.

- Une règle métier se teste **une fois**, à la couche où elle vit.
- **Service** : test unitaire avec un **faux repository en mémoire** qui implémente la même
  interface que le vrai ; jamais de simulation d'un appel interne (`vi.spyOn` sur une
  fonction du module).
- **Repository** : `.int.test.ts` sur la vraie base de test, chaque test dans une
  transaction annulée à la fin ; pour chaque requête, le cas « autre entreprise → refusé ou
  vide », en appelant le repository directement.
- **Calcul pur** (totaux, TVA, marge) : un tableau de cas (`it.each`), entrée → résultat
  attendu.
- **Écran et action serveur** : pas de test unitaire de rendu ; le parcours est couvert par
  l'e2e de la story.

Anchor: src/modules/clients-chantiers/clients-chantiers.service.test.ts, src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts, src/core/recherche.test.ts
