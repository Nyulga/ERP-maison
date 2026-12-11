---
paths:
  - "**/src/modules/**/*.test.ts"
  - "**/src/core/**/*.test.ts"
---
# Tests de service et de calcul pur (ADR 016)

Un `*.int.test.ts` suit `donnees.md`, pas cette règle.

## Fichiers couverts
`<x>.service.test.ts` et autres `<x>.test.ts` d'un module, `src/core/**/*.test.ts`.

## Ce qu'on teste, et comment
- **Service** : test unitaire avec un **faux repository en mémoire** qui implémente la même
  interface que le vrai (`test/faux-repository.ts`) ; jamais de `vi.spyOn` sur une fonction
  interne du module. Un cas nominal, un refus par règle que le service possède.
- **Calcul pur** (totaux, TVA, marge, normalisation) : un tableau de cas `it.each`, entrée →
  résultat attendu.
- Une règle métier se teste **une fois**, à la couche où elle vit. Données : `donnees-de-test.md`
  (fabriques, horloge injectée).

## Ce qu'on n'y teste pas
- Ni la clause d'entreprise ni l'unicité en base : le faux repository ne les rejoue pas, elles
  relèvent de `donnees.md`.
- Ni la matrice des rôles (`autorisation.md`), ni l'analyse de la saisie du formulaire
  (`adapters.md`).

## Exemple
`src/modules/clients-chantiers/clients-chantiers.service.test.ts` : « AC2 — sans nom ou sans
e-mail, refus sur le champ fautif et rien n'est enregistré » (faux repository) ;
`src/core/recherche.test.ts` : tableau `it.each` de `normaliserPourRecherche`.

- Rappels communs : critère = `it("AC<n> — …")` ; constat de revue = `it("F<n> — …")` ; un test figé ne se renomme jamais. Tests écrits avant le code, figés pendant le code. Budget : 25 tests par story (`Test budget`). Test focused : `pnpm vitest run {files}`.

Anchor: src/modules/clients-chantiers/clients-chantiers.service.test.ts, src/core/recherche.test.ts
