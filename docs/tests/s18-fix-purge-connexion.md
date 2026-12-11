---
validated: yes
validated by: reviewer
---
# Acceptance tests — s18-fix-purge-connexion

> Written by the implementer in tests mode and committed with the tests, alone:
> `test(s18-fix-purge-connexion): acceptance tests`. `ztp-gate tests-frozen s18-fix-purge-connexion`
> finds that commit in the history and checks the files below have not changed since. The
> verdict is written by the reviewer in tests mode (`Test validation: agent`).

Work source : `docs/tickets/s18-fix-purge-connexion.md` (issue #6), trois critères, AC1 à
AC3. `ztp-gate` n'est pas installé sur ce poste : le tableau a été vérifié à la main —
3 critères, 3 lignes, chaque nom porte son identifiant. Aucun E2E dans ce plan (aucun écran
ni parcours changé) : la règle « le spec E2E passe au rouge une fois » (`tests.md`) ne
s'applique pas. État : 2e passage (constats 1 à 3 du relecteur, plus bas).

| Criterion | Test (file › name) | Red run (failing assertion) |
|---|---|---|
| AC1 | `src/modules/equipe/purge.repository.int.test.ts › AC1 — une connexion réussie purge les sessions expirées de l'entreprise, et elles seules` | `:92` `toBeNull()` — la session expirée `a-expiree` de l'entreprise du membre est encore lue (squelette de purge sans écriture) |
| AC2 | `src/modules/equipe/purge.repository.int.test.ts › AC2 — une connexion réussie purge les tentatives périmées, jamais un verrou en cours ni un essai récent` | `:157` `toEqual` — 4 lignes restantes au lieu de 2 : la périmée et celle au verrou échu sont encore là |
| AC3 | `src/modules/equipe/fenetre-echecs.test.ts › AC3 — des échecs séparés de plus de 15 min ne s'additionnent pas` | `:65` `toBe(true)` — après 4 échecs, 15 min + 1 s, 1 échec, le bon mot de passe est refusé (`ok: false`) : le service passe encore une fenêtre infinie (squelette) |

Test de couche du plan, hors tableau :

| Test (file › name) | Red run |
|---|---|
| `src/modules/equipe/purge.repository.int.test.ts › reserverEssai — un dernier essai vieux de plus de 15 min repart à 1, jamais sous un verrou en cours` | `:193` `toEqual` — `rang: 3` au lieu de `1` (aucune fenêtre dans le SQL) |

Commande : `pnpm vitest run src/modules/equipe/purge.repository.int.test.ts src/modules/equipe/fenetre-echecs.test.ts src/modules/equipe/equipe.service.test.ts src/modules/equipe/equipe.connexion.test.ts src/modules/equipe/equipe.verrou.test.ts src/modules/equipe/compteur-echecs.repository.int.test.ts`
→ exit 1 ; 10 tests, 4 rouges sur leur assertion (ceux ci-dessus), aucun sur un import, une
colonne manquante ou une mise en place ; 6 verts : s01 (AC2, AC7, F1, `reserverEssai — …`),
s17 (AC1, `poserVerrouSiAbsent — …`), avec le faux repository repris et la fenêtre passée
aux 9 appels de `compteur-echecs`. Base : `erp_test` locale (docker compose, 5432), migrée
jusqu'à 0001, non modifiée. Budget : 4/25.

Ce que chaque test fixe :
- **AC1** — trois sessions avant la connexion du chef A à `DEBUT` : `a-expiree` (A, expirée
  depuis 1 min), `a-valide` (A, valide 1 h), `b-expiree` (B, expirée depuis 1 min). Après :
  la session neuve et `a-valide` sont lues, `a-expiree` n'existe plus, `b-expiree` reste.
  Une purge sans clause d'entreprise efface `b-expiree` (rouge) ; une purge sans clause
  d'expiration efface `a-valide` (rouge). Lecture par `lireSession` (contrat), qui ne filtre
  pas l'expiration.
- **AC2** — quatre lignes posées par le contrat (`reserverEssai` à un instant passé, puis
  `poserVerrouSiAbsent`), dans `poserTentativesAc2` : périmée (dernier essai à 15 min + 1 s,
  sans verrou), récente (15 min − 1 s, sans verrou), verrouillée (dernier essai à
  15 min + 1 s, verrou en cours jusqu'à `DEBUT` + 1 min), verrou échu (dernier essai à
  15 min + 1 s, verrou échu à `DEBUT` − 1 s). Après la connexion : restent la récente et la
  verrouillée. Une purge sans `verrouille_jusqua IS NULL` efface la verrouillée ; une purge
  sans la clause du verrou échu garde la ligne au verrou échu (rouge, prouvé plus bas). La
  lecture des lignes est une requête directe, **en observation seulement** (constat 4
  accepté), restreinte aux quatre e-mails du test.
- **AC3** — avec témoin : une pause de 15 min − 1 s laisse les 5 échecs verrouiller (le bon
  mot de passe est refusé) ; une pause de 15 min + 1 s, accepté.
- **Couche `reserverEssai`** — sur la vraie base : dernier essai à 15 min + 1 s sans verrou
  → rang 1 ; à 15 min − 1 s → rang 2 ; ancien sous verrou en cours → rang 2, verrou
  inchangé ; essais à 20 min puis 10 min (rang 2), puis à `DEBUT` → rang **3** : chaque
  essai écrit son instant (constat 1). Seule la vraie base prouve le `CASE` SQL et le `SET`.

## Ordre migration / tests

La colonne `dernier_essai` n'existe pas dans ce commit, et aucun test n'en a besoin pour
être rouge : le schéma Drizzle n'est **pas** touché (sinon `reserverEssai` écrirait une
colonne absente de la base et AC2 échouerait sur la base, pas sur l'assertion). Les lignes
d'AC2 et du test de couche sont posées par `reserverEssai`, qui écrira `dernier_essai =
maintenant` à la tâche 3. `poserTentatives` de `compteur-echecs.repository.int.test.ts`
n'a pas besoin d'être repris : la colonne arrive avec `DEFAULT now()`, postérieur à
`DEBUT`, et ses lignes ont un verrou (en cours ou échu) qui décide seul.

## Contrat posé par les squelettes

- `RepositoryEquipe` (`equipe.types.ts`) :
  - `reserverEssai(email, maintenant, fenetreMs)` — fenêtre **obligatoire** (amendement du
    PO, constat 3) ;
  - nouveau `purgerApresConnexion(entrepriseId, maintenant, fenetreMs): Promise<void>` ;
  - `TentativesConnexion` reçoit `dernierEssai: Date` (type lu seulement par le faux).
- `equipe.repository.ts` : `purgerApresConnexion` est un squelette neutre
  (`async () => undefined`) ; `reserverEssai` inchangé (il ignore la fenêtre).
- `equipe.connexion.ts` (écart déclaré 1) : `seConnecter` passe `Number.POSITIVE_INFINITY`
  à `reserverEssai` — une fenêtre infinie n'écarte aucun essai, donc le comportement
  d'avant. Aucun appel à `purgerApresConnexion` (tâche 4).

## Fichiers figés repris (décision du plan, tâche 1, et son amendement)

Aucune assertion de s01, s02 ou s17 retirée ni affaiblie ; aucun résultat attendu changé.

- `src/modules/equipe/test/faux-repository.ts`
  - `reserverEssai(email, maintenant, fenetreMs)` : écrit `dernierEssai = maintenant` à
    chaque essai ; le rang repart à 1 sur un verrou échu (comme avant) ou, sans verrou, sur
    un dernier essai `<= maintenant − fenetreMs` ; jamais sous un verrou en cours ;
  - `purgerApresConnexion` ajouté : sessions de **cette** entreprise avec `expireLe <=
    maintenant` ; tentatives au verrou échu, ou sans verrou au dernier essai `<= maintenant
    − fenetreMs` ;
  - une seule fonction `nePlusCompter` porte la condition commune aux deux ;
  - Pourquoi : le faux implémente le contrat élargi ; AC3 a besoin de la fenêtre au service.
- `src/modules/equipe/compteur-echecs.repository.int.test.ts` (amendement du PO du
  2026-12-11, constat 3) : les **9** appels `reserverEssai(…, DEBUT)` reçoivent
  `DUREE_VERROU_MS` (importé de `./equipe.connexion`) ; rien d'autre ne change (Biome a
  seulement replié les lignes devenues trop longues). Pourquoi : la fenêtre est obligatoire,
  et le test d'atomicité (règle 6) exerce ainsi le mode de production. Tous ont lieu à
  `DEBUT`, avec un dernier essai à `DEBUT` ou un verrou : aucun résultat attendu ne change.
  `poserTentatives` n'est pas repris.
- Inchangés (`git diff dev` vide) : `equipe.service.test.ts`, `equipe.connexion.test.ts`,
  `equipe.verrou.test.ts`, `equipe.repository.int.test.ts`,
  `session-cloisonnee.repository.int.test.ts`, `fabriques.ts`.

## Écarts déclarés

1. **`equipe.connexion.ts` touché dans le commit des tests.** La fenêtre obligatoire rend
   `reserverEssai(email, maintenant)` non compilable. Passer `DUREE_VERROU_MS` dès ce commit
   rendrait AC3 vert sans code (le faux porte la fenêtre) ; le squelette passe donc une
   fenêtre infinie, valeur neutre (aucun essai n'en sort), remplacée à la tâche 4.
2. Les preuves jetables sont dans la réponse du 2e passage, plus bas.

## Frozen files
- src/modules/equipe/purge.repository.int.test.ts
- src/modules/equipe/fenetre-echecs.test.ts
- src/modules/equipe/test/faux-repository.ts
- src/modules/equipe/compteur-echecs.repository.int.test.ts
- src/modules/equipe/equipe.service.test.ts
- src/modules/equipe/equipe.connexion.test.ts
- src/modules/equipe/equipe.verrou.test.ts
- src/modules/equipe/equipe.repository.int.test.ts
- src/modules/equipe/session-cloisonnee.repository.int.test.ts
- src/modules/equipe/test/fabriques.ts

## Findings

Revue du relecteur (mode tests, 2026-12-11), sur `24b3213`. Verdict : **validated: no**.

Vérifié à la main (`ztp-gate` absent) : 3 critères, 3 lignes, un test par critère, plus le
test de couche annoncé par le plan ; budget 4/25, aucun budget ni dérogation déclarés par
le plan. Fichiers figés de s01/s02/s17 inchangés (`git diff eb114f9 HEAD` vide sur les sept
fichiers). Exécution rouge refaite (`pnpm vitest run` sur les 6 fichiers) : exit 1, 4 rouges
sur leur assertion (`fenetre-echecs:65`, `purge:91`, `purge:146`, `purge:175`), 6 verts.
`pnpm typecheck` : exit 0. Squelettes sans logique.

Contrôles par neutralisation (temporaires, restaurés, `git diff --exit-code` propre) :
- AC1, purge provisoire des sessions sur le vrai repository : correcte → vert ; sans clause
  d'entreprise → rouge ; sans clause d'expiration → rouge.
- AC3, service avec fenêtre 15 min → vert ; 10 min → rouge ; 20 min → rouge ; sans fenêtre
  → rouge (exécution rouge ci-dessus).
- AC2 et test de couche : la colonne manque, donc pas d'exécution. Raisonnement sur les
  données : la périmée, la récente (15 min − 1 s) et la verrouillée font rougir une purge sans
  `verrouille_jusqua IS NULL`, une fenêtre plus courte ou plus longue, ou une purge qui
  supprime tout. Comme `DEBUT` (2026-03-02) est antérieur à `now()`, une ligne qui prendrait
  `DEFAULT now()` au lieu de `maintenant` rougit aussi : la colonne doit être réellement
  écrite par le SQL, une fenêtre gardée en mémoire ne suffit pas.

1. **major : l'écriture de `dernier_essai` à chaque essai n'est testée nulle part.**
   `purge.repository.int.test.ts:157-189` : `ANCIEN` est réservé deux fois au même instant,
   donc la mise à jour de `dernier_essai` dans le chemin `ON CONFLICT DO UPDATE` ne change
   rien au résultat. Ni AC2 (une seule insertion par ligne) ni AC3 (4 échecs au même instant,
   faux repository) ne le vérifient. Contrôle : dans le faux, la ligne `dernierEssai:
   maintenant` de la branche d'incrément est retirée, et `fenetre-echecs`, `equipe.service`,
   `equipe.connexion` et `equipe.verrou` restent verts (5/5, **zéro rouge**). En SQL, un `set`
   qui oublierait `dernier_essai` remettrait le compteur à 1 à chaque essai une fois passé
   15 min après le premier : par exemple 5 échecs à 5 min d'intervalle ne verrouilleraient
   jamais. C'est un contournement du verrou (règle 5 de `strategie.md`). Correction : dans le
   test de couche, ajouter un cas : essai à `DEBUT` − 20 min, puis à `DEBUT` − 10 min (rang 2),
   puis à `DEBUT` → rang **3** attendu.
2. **major : AC2 ne contient pas de ligne au verrou échu.** Le critère dit « sans verrou en
   cours ». Une ligne au verrou échu et au dernier essai ancien en fait partie, et le plan la
   purge (`verrouille_jusqua <= maintenant OR …`). Une purge limitée à
   `verrouille_jusqua IS NULL AND dernier_essai <= …` laisse AC2 vert, et les lignes
   verrouillées puis abandonnées (des e-mails essayés en boucle) grossissent sans limite.
   C'est le défaut F5 lui-même. Correction : ajouter dans AC2 une quatrième ligne,
   verrou échu (`poserVerrouSiAbsent` à un instant passé), attendue absente.
3. **major : écart déclaré 1 (`fenetreMs` optionnel).** L'oubli par le seul appelant de
   production, `seConnecter` (`equipe.connexion.ts:135`), **est** rattrapé par AC3 : il
   rougit aujourd'hui précisément pour cette raison. Mais avec ce choix, le test d'atomicité
   de `compteur-echecs.repository.int.test.ts` (règle 6, revue F1 de s01) ne tourne plus que
   dans le mode « sans fenêtre », que plus aucun code de production n'utilise après la
   tâche 4. Une branche de fenêtre non atomique (lecture puis écriture) le laisserait vert.
   Recommandation : `fenetreMs` obligatoire, et la fenêtre passée aux 9 appels de
   `compteur-echecs` : tous ont lieu à `DEBUT`, avec un dernier essai à `DEBUT` ou un verrou,
   donc aucun résultat attendu ne change et aucune assertion n'est affaiblie. Ce fichier de
   s01 est figé et le plan n'y autorise que `poserTentatives` : il faut un amendement du plan
   validé par le PO.
4. **Écart 2 accepté.** La lecture directe d'AC2 observe seulement : le code testé (le
   service sur le vrai repository) est bien appelé, et la lecture est limitée aux trois
   e-mails. Ce n'est pas la forme creuse n° 1.
5. **Faux repository : il remplace bien le vrai.** `nePlusCompter` et
   `purgerApresConnexion` reprennent les conditions du plan, avec les mêmes bornes `<=`. La
   durée vient du service, le faux n'a aucune règle qui revient au service. Les tests de
   s01/s17 restent verts avec lui.

### Réponse de l'implémenteur (2e passage)

1. **Constat 1 (majeur) — corrigé dans le test de couche.** E-mail `fenetre-espace` : essai
   à `DEBUT` − 20 min, puis à `DEBUT` − 10 min (rang 2 vérifié), puis à `DEBUT` → rang **3**
   attendu (`purge.repository.int.test.ts:209`). Avant le code, cette assertion n'est pas
   atteinte (le test rougit d'abord à `:193`) ; elle protège contre un `SET` qui oublierait
   `dernier_essai`. Dans le faux, le retrait de `dernierEssai: maintenant` de la branche
   d'incrément ne fait toujours rougir aucun test : la règle vit dans le SQL, elle est
   testée une fois, à la couche du repository.
2. **Constat 2 (majeur) — corrigé dans AC2.** Quatrième ligne `tentative-verrou-echu` :
   dernier essai à 15 min + 1 s, verrou échu à `DEBUT` − 1 s, attendue absente. La mise en
   place des quatre lignes est passée dans `poserTentativesAc2` (sinon AC2 dépassait la
   limite Biome de 60 lignes par fonction) ; la lecture reste restreinte aux quatre e-mails.
3. **Constat 3 (majeur) — appliqué selon l'amendement du PO.** `fenetreMs` obligatoire dans
   le contrat et le faux ; les 9 appels de `compteur-echecs` reçoivent `DUREE_VERROU_MS` ;
   le service passe une fenêtre infinie jusqu'à la tâche 4 (écart déclaré 1).

Exécution rouge du 2e passage : voir le tableau en tête (exit 1, 4 rouges sur leur
assertion — `fenetre-echecs:65`, `purge:92`, `purge:157`, `purge:193` — et 6 verts).

**Preuves à la main** (modifications jetables, restaurées octet pour octet : SHA-256
identiques pour `equipe.schema.ts`, `equipe.repository.ts`, `equipe.connexion.ts` ;
`git diff --exit-code HEAD` propre sur le schéma et le repository). Elles exigent la colonne
en base : `erp_test` n'a **pas** été migrée. Une base jetable dédiée à la story,
`erp_s18_fix_purge_connexion` (locale, docker, 5432), a été créée, migrée jusqu'à 0001 par
`pnpm db:migrate`, complétée par `ALTER TABLE tentatives_connexion ADD COLUMN dernier_essai
timestamptz NOT NULL DEFAULT now()`, puis supprimée (`DROP DATABASE`) ; les tests y ont
tourné avec `DATABASE_URL_TEST` pointé dessus.
- Conception du plan, provisoire (colonne au schéma ; `reserverEssai` : `CASE WHEN verrou
  échu OR (verrou IS NULL AND dernier_essai <= seuil) THEN 1 …` et `dernier_essai =
  maintenant` à chaque essai ; purge en une transaction : sessions `entreprise_id = … AND
  expire_le <= maintenant`, tentatives `verrouille_jusqua <= maintenant OR (IS NULL AND
  dernier_essai <= seuil)` ; service : `DUREE_VERROU_MS` et purge avant
  `effacerTentatives`) → les 6 fichiers : **10/10 verts**.
- Sans `dernier_essai = maintenant` dans le `SET` du `ON CONFLICT` → **rouge à
  `purge…:209`** (`expected 1 to be 3`) ; les 4 autres tests des deux fichiers de base
  restent verts.
- Purge des tentatives sans la clause `verrouille_jusqua <= maintenant` → **rouge à
  `purge…:157`**, ligne en trop : `tentative-verrou-echu@example.com` ; les 4 autres verts.

### Revue du relecteur, 2e passage (sur `abb5d7d`) : **validated: yes**

Vérifications faites à la main (`ztp-gate` absent) :
- **Périmètre.** `git diff --name-only 24b3213 abb5d7d` donne les six fichiers annoncés et
  rien d'autre. `HEAD` correspond à `abb5d7d`. Les six fichiers figés de s01/s17 sont
  inchangés depuis `eb114f9` (`git diff --quiet`, exit 0).
- **`compteur-echecs`.** Exactement 9 appels `reserverEssai(`. J'ai retiré les blancs,
  `, DUREE_VERROU_MS`, la ligne d'import et les virgules finales que Biome a déplacées : le
  fichier est alors identique, octet pour octet, à celui de `24b3213`. Aucune assertion ni
  résultat attendu n'a changé. Avec la fenêtre, aucun résultat ne bouge : tous les appels
  ont lieu à `DEBUT`, le dernier essai est `DEBUT`, et les lignes de `poserTentatives`
  portent un verrou qui décide seul.
- **Exécution rouge refaite** (les 6 fichiers) : exit 1. 4 rouges sur leur assertion
  (`fenetre-echecs:65`, `purge:92`, `purge:157`, `purge:193`), 6 verts. `pnpm typecheck` :
  exit 0. Le nombre de tests reste 4/25.
- **Mordant des nouvelles données, vérifié indépendamment.** Test jetable, supprimé ensuite,
  arbre propre : j'ai rejoué les séquences exactes de `fenetre-espace` et des quatre lignes
  d'AC2 sur le faux repository, qui suit le même contrat.
  - Faux correct : rangs `[2, 3]` ; il reste `recente` et `verrouillee`.
  - Mutant « le `SET` n'écrit pas le dernier essai » : `[2, 1]`, **rouge**.
  - Mutant « purge sans la branche du verrou échu » : `verrouEchu` reste, **rouge**.

  Cela confirme les preuves de l'implémenteur sur sa base jetable (`expected 1 to be 3` à
  `:209`, ligne en trop à `:157`). Je n'ai pas rejoué moi-même la traduction en SQL : voir
  « Non vérifié » ci-dessous.

Constats du 1er passage :
1. **Constat 1 : clos.** Le cas `fenetre-espace` (`purge…:185-190`, `:207-211`) distingue un
   `SET` qui oublie `dernier_essai` : rang 1 au lieu de 3. Preuve : le mutant ci-dessus, et
   la base jetable de l'implémenteur.
2. **Constat 2 : clos.** La ligne `tentative-verrou-echu` (dernier essai ancien, verrou échu
   à `DEBUT` − 1 s) est attendue absente. Une purge limitée à `IS NULL AND dernier_essai <=
   …` la garde, donc rougit. Preuve : même chose.
3. **Constat 3 : clos par l'amendement du PO.** La fenêtre est obligatoire dans le contrat
   et dans le faux. Le test d'atomicité (règle 6) passe désormais la fenêtre de production.
4. **Nouvel écart, `Number.POSITIVE_INFINITY` dans `seConnecter` : accepté.** C'est une
   valeur neutre de squelette :
   - Elle reproduit le comportement d'avant : dans le faux, `dernier <= maintenant − ∞` est
     toujours faux.
   - Elle ne peut pas survivre au vert. AC3 reste rouge tant qu'elle est là (constaté à
     `:65`). Une fois le SQL de la tâche 3 écrit, `maintenant − ∞` donne une date invalide,
     et la connexion d'AC1 et d'AC2 échouerait.
   - La tâche 4 la remplace par `DUREE_VERROU_MS`. La revue du code vérifiera qu'elle a
     disparu.

Non vérifié : le SQL réel de la fenêtre et de la purge. La colonne n'existe pas encore, et
je n'ai pas migré `erp_test`, qui est partagée. Ce SQL sera prouvé par les tests figés une
fois les tâches 2 et 3 livrées. Avant les tâches 3 et 4, la revue du code doit relancer
`purge.repository.int.test.ts` et `compteur-echecs.repository.int.test.ts` sur une base
migrée.
