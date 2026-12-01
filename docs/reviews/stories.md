# Stories Review — ERP maison

Revue déléguée à un sous-agent en contexte neuf (`stories-reviewer`), le 2026-12-01.

Sources revues (aucun intent lié, `docs/intents/` absent — le périmètre approuvé est le
PRD seul) :

- `docs/prd.md` — « Cadré le 2026-12-01 », 10 features en scope. Dernière révision
  commitée : `b355be7`.
- `docs/stories.md` — en-tête « périmètre de 10 fonctionnalités, 2026-12-01 », 15 stories.
  Dernière révision commitée : `b355be7`.
- `templates/stories-review-checklist.md`.
- Pas d'export tracker à fournir. `docs/chiffrage.md` et `docs/lots.md` sont des dérivés
  aval, hors périmètre de cette revue.

> Note de transcription : le rapport du relecteur indiquait que l'historique git ne
> contenait aucun commit. C'est inexact — les deux sources sont commitées en `b355be7`.
> Seule cette mention factuelle a été corrigée ; aucun constat, aucune sévérité et aucun
> verdict n'ont été modifiés.

## Perimeter coverage

| PRD feature | Covered by | OK ? |
|---|---|---|
| Authentification et rôles de bureau (4) | s01-connexion-equipe | ⚠️ partiel (voir M1) |
| Clients (2) | s02-gerer-clients | ✅ |
| Chantiers (2) | s03-gerer-chantiers | ✅ |
| Catalogue produits et stock (3) | s04-catalogue-produits, s09-stock-et-mouvements, s10-devis-confronte-stock | ✅ |
| Bibliothèque d'ouvrages types (3) | s05-ouvrages-types | ✅ |
| Devis depuis un ouvrage type, relié au stock, avec marge (3) | s06-devis-depuis-ouvrage, s10, s08-devis-statuts | ✅ |
| PDF du devis et envoi par mail (4) | s07-devis-pdf-mail | ✅ |
| Serveur MCP sur les domaines de l'ERP (4) | s12-mcp-lecture-domaine, s13-mcp-ecriture-devis | ⚠️ partiel (voir M2) |
| Encaissement par lien de paiement (4) | s14-lien-paiement-envoye, s15-paiement-encaisse | ✅ |
| Catalogue fournisseur par import de tarifs (3) | s11-import-tarifs | ✅ |

- [x] Chaque feature du tableau « In scope » est portée par au moins une story (deux
  couvertures incomplètes : M1, M2)
- [x] Aucun intent lié ; `docs/intents/` inexistant, toutes les stories déclarent
  `Source: docs/prd.md` — rien à vérifier côté tracker

## Scope

- [ ] Toute modification d'une exclusion PRD repose sur une décision d'intent approuvée →
  **non** : s09 prend pour acteur un rôle terrain explicitement hors périmètre, sans
  intent (C1)
- [x] Aucune story ne dépasse le périmètre fonctionnel (réservation de stock, facturation,
  scan, connexion directe distributeurs, agent intégré : tous correctement écartés dans
  les notes)

## Story quality

- [x] Chaque story est une tranche livrable de bout en bout, pas une couche technique
  (aucune story « base de données », « API » ; le socle est absorbé dans s01)
- [ ] Chaque critère d'acceptation peut devenir un test → **non** (M2, M3, m1)
- [x] Agentic notes présentes et utiles sur les 15 stories
- [x] Complexité notée partout, aucun 5, et les six 4 (s01, s07, s12, s13, s14, s15)
  énoncent chacun leur risque

## The list as a whole

- [x] Ordre des dépendances exécutable : aucun cycle, toutes les dépendances pointent vers
  un numéro inférieur
- [ ] Pas de référence avant : **non** → s13 AC3 et s14 AC3 s'appuient sur l'état « payé »
  créé en s15 (M3)
- [x] Ids conformes `s<number>-<slug>`, uniques et stables (s01→s15, slugs distincts)
- [x] Pas de chevauchement de tranche (un léger cumul s05 AC4 / s08 AC4 / s15 AC5, traité
  en mineur)

## Findings

**critical (C1) — s09-stock-et-mouvements** — L'acteur est « chef de chantier », rôle que
le PRD classe explicitement hors périmètre (tableau *Target users* : « hors périmètre (voir
Out of scope) », et « Ce périmètre ne sert que les rôles de bureau ; le terrain est hors
périmètre »). s01 ne crée que chef d'entreprise, chargé d'affaire et secrétaire : l'acteur
de s09 ne peut même pas se connecter. Exécutée telle quelle, la story pousse à créer un
rôle terrain — fuite hors périmètre, sans intent pour l'autoriser. La fonction (entrées et
sorties de stock) reste, elle, parfaitement en scope : le correctif est un changement
d'acteur, mais il doit être explicite.

**major (M1) — s01-connexion-equipe** — La feature PRD s'appelle « Authentification **et
rôles** de bureau » (notée 4, « permissions côté serveur »). Aucun AC ne couvre la création
d'un membre ni l'attribution de son rôle : AC1 part d'« un membre enregistré » et les notes
renvoient à « un mécanisme de création par un administrateur suffit ». La moitié « rôles »
de la feature n'est donc testable nulle part dans le découpage.

**major (M2) — s12-mcp-lecture-domaine** — Le PRD énumère les domaines à exposer :
« chantiers, clients, catalogue, **stock**, ouvrages types et devis ». AC1 liste chantiers,
clients, produits du catalogue, ouvrages types et devis — le **stock** n'apparaît dans
aucun AC, alors que le « I want » le nomme et que la story dépend de s09. Promesse du
périmètre non testable en l'état.

**major (M3) — s13-mcp-ecriture-devis AC3 et s14-lien-paiement-envoye AC3** — Les deux
refusent des transitions sur l'état « payé », qui n'existe qu'à partir de s15 (`s15` AC1).
Référence avant : à leur position dans l'ordre, ces critères ne peuvent pas être testés
sans créer en s14 l'état que s15 est censé introduire. Soit l'état « payé » est déclaré en
s14, soit ces clauses migrent en s15.

**minor (m1) — s12 AC6** — « Les prix d'achat et les marges ne sont exposés qu'aux rôles
qui y ont accès dans l'application » est vide de contenu dans ce périmètre : le PRD donne
l'accès aux marges aux trois rôles de bureau, et s01 note « aucune restriction fine n'est à
construire ici ». Aucun cas négatif testable ; le critère entretient une permission fine
qui n'existe pas.

**minor (m2) — s05-ouvrages-types AC4** — Le taux horaire d'entreprise est un réglage
global, pas un élément de la bibliothèque d'ouvrages types ; il est embarqué ici parce que
s06 en a besoin. Deux valeurs distinctes dans une story. La note l'assume, mais c'est un
mélange à acter.

**minor (m3) — s07-devis-pdf-mail / s14, personas vs tableau PRD** — Le PRD attribue
« produit **et envoie** les devis » au chef d'entreprise et « produit les devis » au chargé
d'affaire ; s07 fait envoyer le devis par un chargé d'affaire et s14 envoyer le lien de
paiement par la secrétaire. Comme aucune story ne définit de permission par rôle, l'écart
doit être tranché explicitement (soit le tableau PRD est descriptif, soit s01 doit porter
la règle).

**minor (m4) — s15 AC5** — « Montant encaissé et montant accepté non encore encaissé pour
une période » est une vue de reporting financier que le PRD ne promet pas (la feature dit
« une notification de paiement à vérifier et à rapprocher du devis »). Extension modeste,
mais à assumer ou retirer.

**minor (m5) — traçabilité des notes** — Plusieurs notes justifient des choix par
`docs/brief.md` (« arbitrage 8 du brief », « arbitrage 16 du brief », « section 9 de
docs/brief.md ») alors que le brief n'est pas la source approuvée. Chaque justification
devrait pointer vers le PRD, seul document de périmètre.

## À ne pas casser en corrigeant

Points relevés comme justes par le relecteur : le gel des prix sur le devis (s06 AC4),
l'exclusion des prix d'achat et des marges du PDF client (s07 AC2), la non-écrasure des
prix de vente à l'import (s11 AC6), la signature et l'idempotence de la notification de
paiement (s15 AC2/AC3), et l'atomicité des écritures de l'agent (s13 AC6) sont exactement
les pièges qu'un découpage rate d'habitude.

Max severity: critical
Stories ready: no
