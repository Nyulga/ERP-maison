# Vérification des notes à l'aveugle — ERP maison

Le 2026-12-01, sur `dev` à `157d20a` (`docs/stories.md` après la revue n°8, `docs/prd.md`
révision 3).

## Méthode

1. Une **copie** de `docs/stories.md` a été préparée hors du dépôt, sans aucune note :
   blocs `### Complexity` retirés, paragraphe de distribution du préambule retiré, mentions
   « Complexité N » des notes pour l'agent retirées, phrase de `s08` citant l'échelle
   retirée. Contrôle avant envoi : `grep -i -E 'complexit|note [1-5]'` sur la copie → aucune
   occurrence ; `grep -c '^## Story'` → 16.
2. Un **sous-agent en contexte neuf** (Opus, effort élevé), qui n'a écrit ni le PRD ni les
   stories, n'a reçu que cette copie et `docs/prd.md`. Interdiction d'ouvrir le dépôt,
   `docs/chiffrage.md`, `docs/lots.md`, `docs/reviews/` ou l'historique git.
3. Échelle fournie, et elle seule : 1 CRUD simple · 2 formulaire, enregistrement, liste ·
   3 logique métier, plusieurs états · 4 intégrations, paiement, rôles · 5 temps réel,
   migration, systèmes externes. Une story prend la note de son signal le plus fort.
4. Comparaison des deux colonnes par script, story par story.

## Résultat

| Story | Note écrite | Note à l'aveugle | Signal retenu à l'aveugle |
|---|---|---|---|
| s01-connexion-equipe | 4 | 4 | Rôles : refus côté serveur (AC3), cloisonnement par entreprise (AC4) |
| s02-gerer-clients | 2 | 2 | Formulaire, enregistrement, liste (AC1 à AC4) |
| s03-gerer-chantiers | 2 | 2 | Formulaire, enregistrement, liste (AC1) |
| s04-catalogue-produits | 2 | 2 | Formulaire, enregistrement, liste (AC1 à AC5) |
| s05-ouvrages-types | 3 | 3 | Logique métier : copie indépendante (AC4), produit absent refusé (AC3) |
| s06-devis-depuis-ouvrage | 3 | 3 | Logique métier et états : totaux, marge, prix figés, brouillon (AC2 à AC7) |
| s07-devis-pdf-mail | 4 | 4 | Intégration : service d'envoi d'e-mails externe (AC3) |
| s08-devis-statuts | 3 | 3 | Plusieurs états, transition interdite (AC2), comptage sur une période (AC4) |
| s09-stock-et-mouvements | 3 | 3 | Logique métier : sortie supérieure au stock refusée (AC4) |
| s10-devis-confronte-stock | 3 | 3 | Logique métier : calcul du disponible et du manquant (AC1, AC2, AC4, AC5) |
| s11-import-tarifs | 3 | 3 | Logique métier : correspondance, rejet ligne à ligne, tout ou rien (AC1 à AC6) |
| s12-mcp-lecture-domaine | 4 | 4 | Intégration et rôles : MCP, jetons révocables, cloisonnement (AC1, AC3, AC4, AC9) |
| s13-mcp-ecriture-devis | 4 | 4 | Intégration et rôles : écriture MCP bornée et tracée (AC1 à AC7) |
| s14-lien-paiement-envoye | 4 | 4 | Paiement : lien de paiement, échec du prestataire (AC1, AC4) |
| s15-paiement-encaisse | 4 | 4 | Paiement : notification signée, idempotence (AC1 à AC3) |
| s16-administration-equipe | 4 | 4 | Rôles : refus côté serveur aux non-chefs (AC2, AC5, AC9) |

**Écarts : 0 sur 16.** Distribution à l'aveugle : 0 × 1 · 3 × 2 · 6 × 3 · 7 × 4 · 0 × 5,
identique à celle de `docs/stories.md`. Aucune story notée 5, donc aucun découpage à
proposer. Le chiffrage (`docs/chiffrage.md`), qui dérive directement des notes, n'est pas
à reprendre.

## Hésitations relevées par le relecteur

Aucune n'a changé de note, mais elles sont à connaître :

- **s01, entre 3 et 4** — le rôle ne restreint rien dans cette story ; 4 retenu pour la
  barrière de droits côté serveur (cloisonnement entre entreprises).
- **s05, entre 2 et 3** — formulaire à lignes imbriquées ; 3 retenu pour la copie
  indépendante et le refus d'un produit absent.
- **s10, entre 2 et 3** — affichage calculé sans état propre ; 3 retenu pour le calcul du
  manquant et l'interdiction de toucher aux montants.
- **s12, s13, s15, entre 4 et 5** — « intégrations » (4) et « systèmes externes » (5) se
  touchent ; 4 retenu, sans temps réel ni migration.
- **s11, entre 3 et 4** — un import peut évoquer une intégration ; 3 retenu, aucune
  dépendance externe.
- **s07, entre 3 et 4** — changement d'état et service externe ; l'intégration l'emporte.
