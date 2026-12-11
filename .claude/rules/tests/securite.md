---
paths:
  - "**/*.int.test.ts"
  - "**/src/assemblage/session*.test.ts"
---
# Tests de sécurité — prouver qu'une attaque échoue, au niveau où vit la défense (ST-99)

## Fichiers couverts
Les tests d'intégration (`*.int.test.ts`) qui prouvent une défense : cloisonnement par
entreprise, session, verrou, saisie piégée. Pas de dossier ni d'outil à part : un test de
sécurité est un test d'intégration ordinaire, nommé `S<n> — …` quand il ne vient pas d'un
critère de story (`AC<n>`).

## Ce qui est déjà prouvé (2026-12-11)

| Attaque | Défense | Test qui la prouve | Neutralisé |
|---|---|---|---|
| Lire ou modifier le client d'une autre entreprise par son identifiant | `deLEntreprise` (`id` **et** `entreprise_id`) | `clients-chantiers.repository.int.test.ts` AC3 (`modifier` refusé, `lire(b, id)` nul, fiche de A intacte) | non (règle 1 neutralisée sur `lister`) |
| Lister ou chercher chez une autre entreprise | filtre `entreprise_id` | même fichier, AC3 et AC4 | oui, `strategie.md` |
| Une requête d'un membre qui voit une autre entreprise | filtre `entreprise_id` du repository `equipe` | `equipe.repository.int.test.ts` AC4, `session-cloisonnee.repository.int.test.ts` | non |
| Cookie absent, falsifié (jeton inconnu) ou expiré | session relue en base par l'empreinte SHA-256 | `session.int.test.ts` AC3 | non |
| Session volée après déconnexion | session supprimée en base | `equipe.repository.int.test.ts` AC5 | non |
| Deviner un mot de passe par essais répétés | verrou de 15 min après 5 échecs | règles 5, 6 de `strategie.md` | non |
| Injection SQL (`'`, `--`, `;`) et jokers `LIKE` (`%`, `_`) dans la fiche et la recherche | constructeur de requêtes Drizzle (paramètres), `motifLike` | `clients-chantiers.repository.int.test.ts` S2 (et AC4 pour `%`, `_`) | oui, deux fois, `strategie.md` |
| Jeton MCP inconnu ou révoqué ; membre désactivé | à venir | règles 24, 25 de `strategie.md` (s12, s16) | — |

Non ajoutés, déjà couverts : **S1** (client d'une autre entreprise, `lire` et `modifier`) est
AC3 ; **S3** (jeton au bon format mais inconnu) est AC3 de `session.int.test.ts` :
`lireSession` ne contrôle aucun format, tout jeton suit le même chemin (empreinte, puis
recherche en base), `"jeton-inconnu"` comme un jeton base64url de 43 caractères.

## Ce qu'on teste, et comment
- **L'attaque elle-même**, avec ce que le navigateur peut vraiment envoyer : l'identifiant
  d'une autre entreprise, un cookie inventé, une saisie que Zod laisse passer.
- **Le repository appelé directement** (`donnees.md`) : le service refuse en amont, un appel
  applicatif n'atteint jamais la défense testée.
- **Un témoin** dans le même test : la donnée légitime reste lisible, sinon un résultat vide
  ne prouve rien.
- **Chaque test de sécurité ajouté est neutralisé une fois** : la défense retirée (filtre
  ôté, SQL concaténé), au moins un rouge, puis restaurée, `git diff` vide ; noté dans la
  table « Contrôles par neutralisation » de `strategie.md`.

## Ce qu'on n'y teste pas
- La matrice des rôles : une seule fois, dans le test de politique (`autorisation.md`).
- Un refus déjà prouvé à une autre couche : jamais rejoué dans une action ou l'E2E.
- Les en-têtes HTTP (CSP, HSTS) et l'audit des dépendances : hors tests (`RULES-INDEX.md`).
- Une liste d'injections recopiée d'internet : les caractères qui cassent une requête mal
  écrite (`'`, `--`, `;`, `%`, `_`) suffisent.

## Exemple
`src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` : « S2 — une saisie
piégée (', --, ;, %, _) est stockée telle quelle, relue à l'identique et cherchée sans erreur
SQL ». Neutralisé : recherche en SQL concaténé → erreur `unterminated quoted string` ;
échappement maison des apostrophes → `l''Église` relu.

- Rappels communs : critère = `it("AC<n> — …")` ; constat de revue = `it("F<n> — …")` ; piste
  de sécurité hors story = `it("S<n> — …")` ; un test figé ne se renomme jamais. Budget : 25
  tests par story (`Test budget`). Test focused : `pnpm vitest run {files}`.

Anchor: src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts, src/assemblage/session.int.test.ts
