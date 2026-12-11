# ADR 007 — Outils de qualité et de test : Biome, dependency-cruiser, Vitest, Playwright

- Status: accepted
- Date: 2026-12-11
- Scope: framing

## Context

La méthode demande un formateur, un linter, une vérification des types, un lanceur de
tests et des tests de bout en bout pour un produit qui a des écrans. `choix.md`
(Architecture) demande en plus que les **frontières entre modules soient vérifiées par
un outil**. Les tests d'accès aux données tournent sur un **vrai PostgreSQL** (ADR 003).

## Decision

| Rôle | Outil |
|---|---|
| Formatage et lint | **Biome** (proposé par `create-next-app`) |
| Frontières entre modules | **dependency-cruiser** (`pnpm boundaries`) |
| Types | **TypeScript** (`tsc --noEmit`) |
| Tests unitaires et d'intégration | **Vitest** ; l'intégration utilise un PostgreSQL local dans Docker |
| Bout en bout | **Playwright**, sur Chromium pendant le cycle |

## Considered options

- **Biome** — retenu : un seul outil, rapide, proposé tel quel par le générateur de
  Next.js.
- **ESLint + Prettier** — écarté : deux outils et deux configurations pour le même
  résultat ici.
- **dependency-cruiser** — retenu : il vérifie les règles d'import entre dossiers
  (un module ne passe que par la porte d'entrée d'un autre), ce que Biome ne fait pas.
- **eslint-plugin-boundaries** — écarté parce qu'il exigerait d'ajouter ESLint en plus de
  Biome.
- **Vitest** — retenu : rapide, compatible TypeScript sans réglage, le plus courant avec
  Next.js aujourd'hui.
- **Jest** — écarté : plus lent et plus de configuration pour TypeScript.
- **Playwright** — retenu : le standard pour piloter un vrai navigateur.
- **Cypress** — écarté : moins rapide, et ne pilote pas plusieurs navigateurs aussi
  simplement.

## Consequences

Plus simple :
- une commande par vérification, toutes citées dans `AGENTS.local.md` ;
- une règle d'architecture (les frontières) devient un contrôle mécanique.

Plus difficile :
- les tests d'intégration exigent **Docker démarré** sur le poste.

À surveiller :
- tenir à jour les règles de `.dependency-cruiser.cjs` quand un module est ajouté.
