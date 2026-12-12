# Stories Review — ERP maison

**Revue n°9**, le 2026-12-12, déléguée à un sous-agent en contexte neuf (`stories-reviewer`,
Opus), sur `dev` à `1e43303`. Elle fait suite à l'ajout de s19, s20 et s21 (intention
`i001-champs-fiche-client`). La revue n°8 (2026-12-01, s01 à s16, « Max severity: minor ») ne
couvre plus ce découpage modifié ; elle reste dans l'historique git.

> Relecture à froid de `docs/stories.md`, comparé à `docs/prd.md` et à l'intention acceptée qu'il
> référence. Chaque problème est classé critique, majeur ou mineur.

Sources relues :
- `docs/prd.md`, **révision 3** (2026-12-01).
- `docs/intents/i001-champs-fiche-client.md` — source `repo`, `validated: yes`,
  `validated-by: PO`, `validated-at: 2026-12-12T15:16:42Z` ; elle référence s19, s20 et s21.
- `docs/stories.md`, état de `dev` au commit `1e43303`.

Aucune source ne manque, aucune n'est en brouillon, aucune n'est inaccessible. s17 et s18 sont
des tickets de correction (`docs/tickets/`) : s19 était bien le prochain numéro libre. Le
découpage précédent (s01 à s16) a été relu en entier.

## Couverture du périmètre

| Fonctionnalité du PRD / résultat attendu de l'intention | Couverte par | OK ? |
|---|---|---|
| F1 Authentification et rôles de bureau (dont désactiver un membre et protéger le dernier chef) | s01, s16 | ✅ |
| F2 Clients | s02 | ✅ |
| F3 Chantiers | s03 | ✅ |
| F4 Catalogue produits et stock (mouvements tracés, confrontation au stock) | s04, s09, s10 | ✅ |
| F5 Bibliothèque d'ouvrages types | s05 | ✅ |
| F6 Devis depuis un ouvrage type, avec marge, TVA unique, états, comptage | s06, s08, s10 | ✅ |
| F7 PDF du devis et envoi par mail | s07 | ✅ |
| F8 Serveur MCP (lecture des 6 domaines, écriture limitée au chantier et au devis brouillon) | s12, s13 | ✅ |
| F9 Encaissement par lien de paiement | s14, s15 | ✅ |
| F10 Import d'un fichier de tarifs CSV | s11 | ✅ |
| i001 : fiche selon le type (particulier / entreprise / organisme public) | s19 (AC1, AC2, AC5) | ✅ |
| i001 : remplissage automatique depuis l'annuaire (SIRET ou nom) | s20 (AC1 à AC4) | ✅ (organismes publics non nommés dans les critères, voir constats) |
| i001 : données propres (SIRET contrôlé, TVA au bon format, adresse de facturation distincte) | s19 (AC3, AC4, AC5) | ✅ (contrôle de forme de la TVA sans critère, voir constats) |
| i001 : devis conforme (raison sociale, SIRET, TVA, adresse de facturation sur le PDF) | s21 (AC1, AC2) | ✅ |
| i001 : recherche élargie (nom, raison sociale, SIRET) | s19 AC7 | ✅ |
| i001 : clients existants « type à préciser », fiche à compléter avant l'envoi d'un devis | s19 AC6, s21 AC3 | ✅ |
| i001 : l'agent (MCP) lit les nouveaux champs avec les mêmes contrôles | aucune story ne le dit dans un critère (seulement une note de s19) | ❌ (majeur) |
| i001 : signal de réussite (client pro créé par son SIRET, devis à son identité légale) | s20 + s21 (+ s07) | ✅ |

- [x] Chaque fonctionnalité du tableau « In scope (core loop) » du PRD est livrée par au moins une story.
- [x] L'intention référencée est acceptée et ses résultats attendus sont couverts — reste la
  lecture des nouveaux champs par l'agent, sans critère qui la vérifie.

## Périmètre

- [x] Tout changement d'une exclusion du PRD a une décision explicite dans une intention
  approuvée : la distinction particulier / professionnel, écartée de s02, est levée dans
  « Scope decisions » (PO, 2026-12-12) ; « Export comptable » reste exclu et aucune story n'en
  livre ; facturation et Chorus Pro restent dehors.
- [x] Aucune story ne dépasse le périmètre. L'intention dit que l'agent « créera des clients »,
  mais elle ne lève pas l'exclusion du PRD « Écriture par l'agent sur les clients » ; le
  découpage a raison de ne pas la réintroduire (s13 AC7 interdit toujours la création de client
  par l'agent).

## Qualité des stories

- [x] Chaque story est une tranche livrable de bout en bout, pas une couche technique.
- [x] Chaque critère d'acceptation peut devenir un test (s20 AC3 : le délai sera chiffré au plan).
- [x] Les notes pour l'agent sont présentes et utiles (migration additive, clé de Luhn, piège La
  Poste, faux adaptateur, rien dans le journal, vue client explicite).
- [x] La complexité est notée ; aucune story à 5 ; chaque 4 dit son risque (s20 : service externe).

## La liste dans son ensemble

- [x] L'ordre des dépendances s'exécute de haut en bas : s19 → s02 (livrée) ; s20 → s19 ; s21 →
  s07 et s19. Aucun cycle, aucune référence en avant.
- [x] Les ids sont bien formés, uniques et stables ; le saut s17/s18 est justifié par les tickets.
- [x] Pas de chevauchement : s21 prolonge le PDF de s07 sans reprendre ses critères ; la recherche
  de s19 AC7 (clients internes) et celle de s20 AC2 (annuaire externe) sont distinctes.

## Constats

- **majeur — s19 / s12 (couverture de l'intention).** L'intention impose que l'agent (MCP)
  accède aux nouveaux champs avec les mêmes contrôles. Seule une note de s19 le dit ; s12 et s13
  n'ont pas été modifiées, leur source reste `docs/prd.md`, et s12 AC1 dit seulement « la liste
  … des clients ». s12 n'est pas encore construite : sa recherche et son plan liront s12, pas une
  note de s19. À corriger : un critère vérifiable, dans s12 ou dans une story i001.
- **mineur — s19 (note MCP) / intention.** La note cite s13 « avec les mêmes contrôles », comme
  si l'agent écrivait des clients ; l'intention le dit aussi (« lira et créera des clients »).
  Les deux contredisent l'exclusion du PRD et s13 AC7, que l'intention ne lève pas. À clarifier :
  l'agent lit les champs, il ne crée pas de client (texte de l'intention à faire corriger par le PO).
- **mineur — s19 AC3.** Le critère refuse tout SIRET à clé fausse, alors que la note signale
  l'exception des établissements de La Poste (SIREN 356 000 000). L'exception doit apparaître dans
  le critère une fois confirmée en recherche.
- **mineur — s19 AC4.** L'intention demande un « numéro de TVA au bon format » ; le critère ne
  vérifie que la clé d'un numéro français. Un numéro mal formé (longueur, préfixe) et la forme d'un
  numéro étranger n'ont aucun critère.
- **mineur — s20 AC1 / AC2.** L'intention promet le remplissage « pour une entreprise ou un
  organisme public » ; les critères ne nomment qu'« une entreprise ». Si l'annuaire retenu ne
  couvre pas les organismes publics, ce résultat tombe sans qu'aucun critère ne le signale.
- **mineur — s21.** La note demande d'afficher le contact (« à l'attention de ») s'il est
  renseigné, mais aucun critère ne le teste : exigence (un critère) ou option de la recherche (le dire).
- **mineur — en-tête de `docs/stories.md`.** Il dit toujours « 16 stories » et une répartition
  des notes sans s19 (3), s20 (4) et s21 (3) ; « Ordre de livraison » ne situe pas s19 à s21.

## Verdict

Aucun constat critique. Le constat majeur (lecture des nouveaux champs par l'agent) est à
corriger dans `docs/stories.md` avant que s12 n'entre en recherche ; il ne bloque pas s19, s20 ni
s21.

Max severity: major
Stories ready: yes
