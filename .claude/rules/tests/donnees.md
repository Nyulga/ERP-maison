---
paths:
  - "**/*.int.test.ts"
  - "**/src/core/db/test/**"
---
# Tests d'accès aux données — la vraie base, une transaction annulée (ADR 016)

## Fichiers couverts
Tout `*.int.test.ts` et l'outil `src/core/db/test/transaction-annulee.ts`. Dans un module, un
test qui touche la base se nomme `<x>.repository.int.test.ts`, à côté du repository.

## Ce qu'on teste, et comment
- Seuls tests sur la **vraie base** (`DATABASE_URL_TEST`, `docker compose up -d`) : chaque test
  dans une transaction annulée (`dansUneTransactionAnnulee`).
- Pour **chaque requête d'un repository**, le cas « autre entreprise → refusé ou vide », **en
  appelant le repository directement** : le service refuse en amont, un appel applicatif
  n'atteint jamais la clause.
- Ce que seule la base révèle : unicité par entreprise, pagination, atomicité et idempotence
  d'une écriture rejouable. Une concurrence réelle sort du pool, pas d'une transaction annulée.

## Ce qu'on n'y teste pas
- Pas de requête écrite à la main dans le test à la place de l'appel au repository.
- Pas de règle métier ni de refus de rôle (`services.md`, `autorisation.md`).

## Exemple
`src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` : « AC4 — la recherche
par nom ignore casse et accents et ne voit que mon entreprise » ; `src/modules/equipe/equipe.repository.int.test.ts` :
« AC4 — chaque requête d'un membre ignore les données d'une autre entreprise ».

- Rappels communs : critère = `it("AC<n> — …")` ; constat de revue = `it("F<n> — …")` ; un test figé ne se renomme jamais. Tests écrits avant le code, figés pendant le code. Budget : 25 tests par story (`Test budget`). Test focused : `pnpm vitest run {files}`.

Anchor: src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts, src/core/db/test/transaction-annulee.ts
