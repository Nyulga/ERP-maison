# ADR 019 — La table `entreprises` et le résultat typé vivent dans la couche commune

- Status: accepted
- Date: 2026-12-11
- Scope: story s02-gerer-clients

## Context

s02 crée le deuxième module, `clients-chantiers`. Deux choses dont il a besoin ont été
posées par s01 dans le module `equipe` :

- **la table `entreprises`**, cible de la clé étrangère `clients.entreprise_id`. Or la règle
  `module-par-son-index` (`.dependency-cruiser.cjs`) interdit d'importer `equipe.schema.ts`
  depuis un autre module, et passer par `equipe/index.ts` ferait échouer `drizzle-kit` :
  l'index réexporte `equipe.repository.ts`, qui importe `server-only`, et `drizzle-kit`
  charge le schéma sans la condition `react-server` ;
- **le résultat typé** (`Resultat`, `ErreurMetier`) et la mise en forme d'une saisie
  invalide (`erreurDeSaisie`, `SAISIE_INVALIDE`) : les recopier est refusé par `jscpd`.

`docs/choix.md` donne déjà la réponse de fond : la couche commune porte « session,
cloisonnement par entreprise, trace des actions ». L'entreprise est l'unité du
cloisonnement, pas une donnée de l'équipe.

## Decision

- La définition de la table `entreprises` passe de `src/modules/equipe/equipe.schema.ts` à
  `src/core/db/entreprises.schema.ts`, **inchangée** (mêmes colonnes, mêmes noms). Elle est
  réexportée par `src/assemblage/schema.ts`. Chaque module la référence pour sa clé
  étrangère. Seul le module `equipe` l'écrit (installation) ; les autres la référencent
  sans jamais y écrire.
- `Resultat`, `ErreurMetier`, `erreurDeSaisie` et `SAISIE_INVALIDE` passent dans
  `src/core/resultat.ts`. `equipe` les importe de là et continue de réexporter les deux
  types par son `index.ts`, pour que ses appelants ne changent pas.
- Preuve exigée : la migration générée par s02 ne contient **aucune** instruction sur
  `entreprises`.

## Considered options

- **Exception à `module-par-son-index` pour les `*.schema.ts`** — rejetée : elle modifie un
  fichier protégé et ouvre une brèche durable entre modules pour un besoin que la couche
  commune couvre déjà.
- **Pas de clé étrangère, cloisonnement par le code seul** — rejetée par le PO : la base ne
  garantirait plus qu'un client appartient à une entreprise qui existe.
- **Exporter les outils de résultat par `equipe/index.ts`** — rejetée par le PO : chaque
  futur module dépendrait d'`equipe` pour un outil sans rapport avec l'équipe.
- **Recopier les outils dans chaque module** — rejetée : refusée par `jscpd`, et deux
  copies divergent.

## Consequences

Plus simple : tout module ajoute sa clé étrangère vers `entreprises` et renvoie le même
résultat typé, sans dépendre d'un autre domaine.

Plus difficile : s02 touche trois fichiers de s01 (`equipe.schema.ts`,
`equipe.repository.ts`, `equipe.validation.ts`/`equipe.types.ts`), sans changer leur
comportement : leurs tests doivent rester verts, inchangés.

À surveiller : `src/core/db/` ne doit pas devenir le dépôt des tables de tous les modules.
Seule l'unité de cloisonnement y vit.
