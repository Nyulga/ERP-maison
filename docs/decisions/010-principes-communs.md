# ADR 010 — Principes de code communs, vérifiés par `pnpm verifier`, et assemblage des dépendances

- Status: accepted
- Date: 2026-12-11
- Scope: framing (chore principes-communs)

## Context

Le PO a fourni une « Règle 00 · Principes communs » (SOLID, limites chiffrées, anti-patterns,
sobriété, nommage, commentaires, non-régression) écrite pour un autre cadre de travail
(`INTENT.md`, « lots », agents `revue` et `non-regression`). Il faut l'adapter à ce projet et
à la méthode, et rendre mécanique tout ce qu'un outil peut contrôler : une limite que rien ne
vérifie finit par être dépassée sans que personne le voie.

Le principe d'inversion des dépendances demande en plus un endroit unique où les
dépendances sont créées, que la structure de l'ADR 008 ne prévoyait pas : jusqu'ici
`creerBase()` lisait l'environnement lui-même, dans la couche commune.

## Decision

1. **Règle de zone `principes`** (`.claude/rules/principes.md`), applicable à `src/`, `e2e/`
   et `scripts/` : la règle du PO adaptée, sans rien recopier de la doctrine de test de la
   méthode, qui prime.
2. **Limites chiffrées** : 250 lignes par fichier, 60 par fonction, 3 paramètres, complexité
   cognitive ≤ 10, duplication ≤ 2 %, aucun cycle. L'imbrication (≤ 3) est relue, faute
   d'outil.
3. **Une commande** : `pnpm verifier` enchaîne Biome (limites et lint), dependency-cruiser
   (cycles et frontières), jscpd (duplication) et `scripts/verifier-desactivations.mjs`
   (`biome-ignore`, `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, fichiers ou dossiers
   `utils`, `helpers`, `common`, `misc`).
4. **`src/assemblage/`** : seul endroit où les instances uniques sont créées (la connexion à
   la base dans `base.ts`) et où les dépendances des services sont assemblées. Un service
   reçoit son repository et ses adaptateurs en paramètre. `src/modules/`, `src/core/` et
   `src/adapters/` ne l'importent jamais ; seules les portes (`src/app/`) et les tests le
   font — règle `assemblage-depuis-les-portes` de `.dependency-cruiser.cjs`.

## Considered options

- **Complexité cyclomatique ≤ 8 (règle d'origine)** — écartée : Biome ne la mesure pas ; sa
  complexité cognitive, qui pénalise aussi l'imbrication, la remplace à ≤ 10.
- **ESLint pour `max-depth` et la complexité cyclomatique** — écarté : un second linter
  pour une seule mesure, alors que l'ADR 007 a retenu Biome seul.
- **Laisser `creerBase()` lire l'environnement** — écarté : la couche commune créerait
  elle-même ses dépendances, et chaque appelant aurait sa propre connexion.
- **Hexagonal complet (ports partout)** — écarté par `docs/choix.md` : un objet de
  dépendances passé au service suffit à le tester sans base.
- **Garder les seules commandes `pnpm lint` et `pnpm boundaries`** — écarté : ni la
  duplication ni les désactivations de règle ne seraient contrôlées.

## Consequences

Plus simple :
- une seule commande dit si le code respecte les plafonds ;
- un service se teste avec un repository simulé, passé en paramètre.

Plus difficile :
- `noExcessiveLinesPerFile` est encore une règle « nursery » de Biome : son nom ou son
  comportement peut changer à une mise à jour de Biome ;
- les portes doivent aller chercher leurs dépendances dans `src/assemblage/`.

À surveiller :
- que `src/assemblage/` reste de l'assemblage, sans règle métier ;
- l'imbrication, contrôlée seulement en relecture.
