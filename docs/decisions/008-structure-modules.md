# ADR 008 — Structure du code : modules par domaine, couche commune, portes, adaptateurs

- Status: accepted
- Date: 2026-12-11
- Scope: framing

## Context

`choix.md` (Architecture) fixe le principe : six modules par domaine, une couche commune,
trois portes minces, l'e-mail et le paiement derrière une prise remplaçable. Il faut le
traduire en dossiers et en règles qu'un outil peut vérifier (ADR 007).

## Decision

```
src/
  app/                  porte « écrans » (Next.js) ; plus tard app/api/mcp (s12)
                        et la route de notification de paiement (s15)
  modules/<domaine>/    equipe, clients-chantiers, catalogue-stock, ouvrages, devis,
                        paiement — créés par la première story qui en a besoin
    index.ts            seule porte d'entrée du module pour les autres
    <domaine>.service.ts      règles métier
    <domaine>.repository.ts   accès aux données (Drizzle)
    <domaine>.schema.ts       tables du module
  core/                 couche commune : environnement, connexion à la base,
                        session et contexte, cloisonnement par entreprise, trace
  adapters/             prises remplaçables : e-mail (s07), paiement (s14)
```

Règles d'import, vérifiées par `pnpm boundaries` :
- `core/` n'importe ni `modules/`, ni `app/`, ni `adapters/` ;
- `modules/` n'importe jamais `app/` ; un module n'importe un autre que par son `index.ts` ;
- `adapters/` n'importe ni `modules/` ni `app/` ;
- aucune dépendance circulaire.

Un module **n'écrit que dans ses propres tables** ; il lit les autres par leurs fonctions
publiques.

## Considered options

- **Modules par domaine + couche commune** — retenu : c'est la traduction directe de
  `choix.md` ; chaque agent a une zone de travail nette.
- **Dossiers par type technique (`services/`, `repositories/`, `components/`)** — écarté
  parce qu'une story toucherait tous les dossiers, et qu'on ne verrait plus quel module
  écrit dans quelles tables.
- **Hexagonal complet (ports et adaptateurs partout)** — écarté par `choix.md` :
  surdimensionné ; seules l'e-mail et le paiement ont une prise remplaçable.

## Consequences

Plus simple :
- une règle métier vit à un seul endroit et sert les trois portes ;
- la frontière entre modules est un contrôle, pas une bonne intention.

Plus difficile :
- résister à la tentation de mettre une règle métier dans une page ou une action serveur.

À surveiller :
- le module `devis` qui avale tout (risque déjà noté dans `choix.md`) ;
- les dossiers `modules/` et `adapters/` sont vides à la fondation : la première story qui
  crée un module ajoute sa règle de zone.
