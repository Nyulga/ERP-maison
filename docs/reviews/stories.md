# Stories Review — ERP maison

**Revue n°10**, le 2026-12-12, déléguée à un sous-agent en contexte neuf et en lecture seule
(`stories-reviewer`, Opus), sur `dev` à `b727db1`. Elle suit la correction « docs: corrige les
stories après la revue n°9 ». La revue n°9 (« Max severity: major ») reste dans l'historique git.

> Relecture à froid de `docs/stories.md`, comparé à `docs/prd.md` et à l'intention acceptée qu'il
> cite. Chaque problème est classé critique, majeur ou mineur.

Sources relues :
- `docs/prd.md`, **révision 3** (2026-12-01).
- `docs/intents/i001-champs-fiche-client.md` : source `repo`, `validated: yes`,
  `validated-by: PO`, `validated-at: 2026-12-12T15:36:37Z` (revalidée après la revue n°9). Elle
  cite s19, s20 et s21.
- `docs/stories.md`, sur `dev` au commit `b727db1`.
- Grille : `templates/stories-review-checklist.md` ; pour comparer, la revue n°9.

Aucune source ne manque, aucune n'est en brouillon et toutes sont lisibles. s17 et s18 sont des
tickets de correction, ce qui explique le saut dans la numérotation.

## Couverture du périmètre

| Fonctionnalité du PRD / résultat attendu de l'intention | Couverte par | OK ? |
|---|---|---|
| F1 Authentification et rôles de bureau (dont désactiver un membre et protéger le dernier chef actif) | s01, s16 | ✅ |
| F2 Clients | s02 | ✅ |
| F3 Chantiers | s03 | ✅ |
| F4 Catalogue produits et stock (mouvements tracés, confrontation) | s04, s09, s10 | ✅ |
| F5 Bibliothèque d'ouvrages types | s05 | ✅ |
| F6 Devis depuis un ouvrage type (ligne libre, TVA unique, TTC, marge, états, comptage) | s06, s08, s10 | ✅ |
| F7 PDF du devis et envoi par mail | s07 | ✅ |
| F8 Serveur MCP (lecture des 6 domaines, écriture limitée au chantier et au devis brouillon, jeton révocable, membre désactivé refusé, trace) | s12, s13 | ✅ |
| F9 Encaissement d'un devis accepté par lien de paiement | s14, s15 | ✅ |
| F10 Import d'un fichier de tarifs CSV | s11 | ✅ |
| i001 : fiche selon le type (seuls les champs utiles) | s19 AC1, AC2, AC5 | ✅ (aucun critère n'impose un type à la création, voir constats) |
| i001 : remplissage automatique depuis l'annuaire (SIRET ou nom, entreprises et organismes publics) | s20 AC1, AC2 | ✅ |
| i001 : l'annuaire ne bloque jamais, les particuliers ne sont jamais cherchés | s20 AC3, AC4 | ✅ |
| i001 : données propres (SIRET contrôlé, TVA au bon format, adresse de facturation distincte) | s19 AC3, AC4, AC5 | ✅ |
| i001 : devis conforme (raison sociale, SIRET, TVA, adresse de facturation sur le PDF) | s21 AC1, AC2, AC4 | ✅ |
| i001 : recherche élargie (nom, raison sociale, SIRET) | s19 AC7 | ✅ |
| i001 : clients existants « à préciser », fiche à compléter avant l'envoi d'un devis | s19 AC6, s21 AC3 | ✅ |
| i001 : l'agent (MCP) lit les nouveaux champs et ne crée aucun client | s12 AC10, s13 AC7 | ✅ (majeur de la revue n°9 corrigé) |
| i001 : signal de réussite (client pro créé par son SIRET, devis à son identité légale) | s20 + s21 (avec s07) | ✅ |

- [x] Chaque fonctionnalité du tableau « In scope (core loop) » du PRD est livrée par au moins une story.
- [x] L'intention citée est acceptée et tous ses résultats attendus sont couverts (`Intent source: repo`).

## Périmètre

- [x] Toute levée d'une exclusion a une décision explicite dans une intention approuvée : la
  distinction particulier / entreprise / organisme public (« Scope decisions », PO, 2026-12-12),
  qui couvre aussi « Pas de segmentation » de la feature 2 ; l'annuaire public, nouvelle
  dépendance externe, est accepté dans « Constraints » ; « Export comptable et pré-comptabilité »
  reste exclu ; Chorus Pro et la facturation restent dehors.
- [x] Aucune story ne dépasse le périmètre : l'agent ne crée toujours aucun client (s13 AC7) et
  l'intention le dit clairement ; l'usage « depuis un téléphone » (s20, 390 px) porte sur
  l'application web, pas sur l'application mobile installable, qui reste exclue.

## Qualité des stories

- [x] Chaque story est une tranche livrable de bout en bout ; la migration de s19 est faite dans
  la story qui en a besoin.
- [x] Chaque critère peut devenir un test — deux réserves mineures (s19 AC4, s19 AC6) ; le délai
  de s20 AC3 et l'exception La Poste de s19 AC3 seront chiffrés en recherche et au plan.
- [x] Les notes pour l'agent sont présentes et utiles.
- [x] La complexité est notée ; aucune story à 5 ; chaque story notée 4 dit son risque ; le
  décompte de l'en-tête (19 stories : trois à 2, huit à 3, huit à 4) est exact.

## La liste dans son ensemble

- [x] L'ordre des dépendances s'exécute de haut en bas, sans cycle ni référence en avant (s19 →
  s02 ; s20 → s19 ; s21 → s07 et s19 ; s12 → s05, s06, s09, s16 et s19) ; l'ordre de livraison
  place s19 avant s12.
- [x] Les ids sont bien formés, uniques et stables.
- [x] Aucun chevauchement : s21 prolonge le PDF de s07 ; s19 AC7 (recherche interne) et s20 AC2
  (annuaire) sont distinctes ; s12 AC10 porte la lecture MCP et s19 y renvoie.

## Constats

Les corrections demandées par la revue n°9 sont toutes faites. Restent six constats, tous mineurs :

- **mineur — s19 (création sans type).** L'intention dit qu'à la création on choisit un des trois
  types ; seule une note le dit. Aucun critère ne vérifie qu'une création sans type, ou « à
  préciser », est refusée côté service. Sans lui, une nouvelle fiche pourrait naître « à
  préciser », et s21 AC3 bloquerait son devis.
- **mineur — s19 AC6.** Une fiche « à préciser » « reste modifiable », sans dire si on peut
  l'enregistrer sans choisir un vrai type.
- **mineur — s19 AC4.** Pour un numéro étranger, « de longueur impossible » ne fixe aucune borne
  vérifiable : l'écrire dans le critère, ou dire que la recherche la fixe.
- **mineur — s21 / s07.** L'intention demande de vérifier les mentions du client exigées sur un
  devis « avant s07 » ; le découpage reporte la vérification à la recherche de s21, après s07, et
  la note de s07 n'en parle pas. Une mention obligatoire découverte tard ferait refaire la mise en
  page du PDF de s07.
- **mineur — intro de la section i001.** Elle dit « sans toucher aux seize premières », alors que
  s12 a reçu AC10 et une dépendance vers s19 ; l'en-tête ne cite que `docs/prd.md` comme source.
- **mineur — en-tête.** « Aucune note ci-dessous ne nomme de fichier ni de framework » est périmé
  (s19 et s20 citent des chemins du code, légitimes maintenant que l'architecture existe).

## Verdict

Aucun constat critique ni majeur. Le périmètre du PRD (révision 3) et l'intention i001 sont
entièrement couverts, sans fuite hors périmètre, et l'ordre des dépendances s'exécute. Les six
mineurs sont des précisions de critère ou de texte ; ceux de s19 sont à faire de préférence avant
l'entrée de s19 en recherche.

Max severity: minor
Stories ready: yes
