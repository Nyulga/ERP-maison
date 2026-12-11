---
validated: yes
---
# Plan — Story s01-connexion-equipe

Branch: `feature/s01-connexion-equipe`
Research: `docs/research/s01-connexion-equipe.md` — read it first; this plan does not repeat it.

## Target story
s01 — Se connecter à l'ERP (complexité 4, piste `full`). AC1 à AC6 de `docs/stories.md`,
plus **AC7, ajouté par le PO le 2026-12-11** : « Après 5 échecs de connexion sur un même
identifiant, les essais suivants sont refusés pendant 15 minutes, avec le même message
qu'un échec ordinaire, que l'identifiant existe ou non. »

**Décisions du PO (2026-12-11)**, consignées par cette story :
- identifiant = **adresse e-mail**, normalisée en minuscules, **unique sur l'instance** ;
- installation : `pnpm exec tsx scripts/installer.ts` lit dans `.env.local` le nom de
  l'entreprise, le nom, l'e-mail et le mot de passe du chef ; refuse si une entreprise existe ;
- valeurs par défaut : **TVA 20 %** (2000 points de base), **taux horaire 65 € HT**
  (6500 centimes) ;
- session : **8 h glissantes** (chaque requête authentifiée repousse l'expiration) ;
- **pas de phase design** pour s01 et s02 : écrans fonctionnels sans style, habillés au
  cours DS-06 (ADR 017) ;
- `server-only` actif partout où la règle l'exige ; dans les tests, il est neutralisé par
  `vi.mock("server-only", () => ({}))` en tête de chaque fichier de test qui importe du code
  serveur. `vitest.config.ts` ne change pas et les hooks de l'agent ne sont jamais coupés
  (décision du PO, 2026-12-11).

## Tasks (ordered)
1. [x] **Dépendances** : ajoutées au commit de tests (`@node-rs/argon2`, `server-only`,
   `tsx`). **Décision du PO (2026-12-11)** : `@oslojs/crypto` étant marqué « no longer
   supported » sur npm, il est remplacé par `node:crypto` (jeton aléatoire, SHA-256) ;
   pas de `timingSafeEqual` : aucun secret n'est comparé dans notre code (ADR 018 §6,
   correction F2 de la revue) ; retirer `@oslojs/crypto` et `@oslojs/encoding` par `pnpm remove`.
   Jamais d'édition manuelle de `package.json`.
2. [x] **`server-only` sous Vitest** : chaque fichier de test qui importe du code serveur
   commence par `vi.mock("server-only", () => ({}))` ; aucune modification de
   `vitest.config.ts`.
3. [x] **Décisions écrites** : `docs/decisions/017-ecrans-sans-design-s01-s02.md`,
   `docs/decisions/018-connexion-et-installation.md` (e-mail, installation, défauts,
   session glissante, verrouillage, `node:crypto` à la place d'`@oslojs/crypto` — remplace
   ce point de l'ADR 006 —, base `erp_e2e` dédiée au test de bout en bout). (AC7 est déjà ajouté à s01 dans `docs/stories.md`,
   au plan, pour le contrôle `ztp-gate acceptance-tests`.)
4. [x] **Tests d'acceptation** (tableau ci-dessous) écrits, prouvés rouges sur leur
   assertion, commit `test(s01-connexion-equipe): acceptance tests`, puis figés. Fabriques
   `src/modules/equipe/test/fabriques.ts` (`uneEntreprise()`, `unMembre()`), horloge fixe.
5. [x] **Couche commune** : `src/core/horloge.ts` (horloge injectable), `src/core/crypto/`
   (hachage argon2id du mot de passe, jeton aléatoire, empreinte SHA-256 ; la session se
   retrouve par égalité sur l'empreinte et argon2 vérifie le mot de passe, donc pas de
   `timingSafeEqual` — ADR 018 §6), `src/core/journal.ts` (JSON, jamais d'e-mail ni de secret), extension de
   `src/core/env.ts` pour les variables d'installation (schéma séparé, lu seulement par
   l'installation). Tests de la couche au fil de l'eau.
6. [x] **Schéma et migration** : `src/modules/equipe/equipe.schema.ts` — `entreprises`,
   `reglages` (1-1 entreprise : `taux_horaire_centimes`, `taux_tva_points_base`),
   `membres` (entreprise, e-mail unique, nom, rôle parmi 3, empreinte du mot de passe,
   `actif`), `sessions` (empreinte du jeton en clé, membre, entreprise, expiration),
   `tentatives_connexion` (e-mail normalisé, échecs, verrouillé jusqu'à) ; index sur
   l'entreprise et chaque clé étrangère ; réexport dans `src/assemblage/schema.ts`
   (décision du PO du 2026-12-11 : `src/core/` n'importe aucun module ; `drizzle.config.ts`
   pointe dessus, `src/core/db/schema.ts` est supprimé) ;
   `pnpm db:generate` ; SQL relu ; **commit séparé** `feat(s01-connexion-equipe): migration
   equipe` ; `pnpm db:migrate` sur la base de dev et la base de test.
   **Écart (décision du PO, 2026-12-11)** : pas de commit séparé — le contrôle « modifications
   non indexées » du pre-commit le rend impossible ; la migration est dans le commit de la
   story (la fusion squash en fait de toute façon un seul commit sur `dev`).
7. [x] **Module `equipe`** : `equipe.validation.ts` (Zod : e-mail, mot de passe),
   `equipe.repository.ts` (toute lecture par entreprise de la session, sauf la recherche du
   membre par e-mail à la connexion), `equipe.service.ts` (`seConnecter`, `lireSession`,
   `seDeconnecter`, `lireAccueil`, `installer`, résultat typé, horloge et repository
   injectés), `index.ts`.
8. [x] **Assemblage** : `src/assemblage/equipe.ts` (repository → service) et
   `src/assemblage/session.ts` : `exigerSession()` (lecture du cookie avec `await cookies()`,
   `lireSession`, redirection vers `/connexion` sinon ; mémorisé par `React.cache`), cookie
   `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, **sans `Max-Age`** : l'expiration de
   8 h glissantes vit en base et fait foi (ADR 018 §4, correction F2 de la revue).
9. [x] **Écrans** sans style : `src/app/connexion/page.tsx` + action serveur (formulaire
   e-mail / mot de passe, erreurs par champ, labels reliés), `src/app/page.tsx` protégé
   (nom, rôle, nom de l'entreprise, taux horaire et TVA en euros / pourcentage), action de
   déconnexion. Remplace « Application en construction ».
10. [x] **Installation** : `scripts/installer.ts` (appelle le service `installer` par
    l'assemblage) ; variables d'installation ajoutées à `.env.example` sans valeur réelle ;
    une variable déjà présente dans l'environnement n'est jamais écrasée par le fichier
    d'environnement local. **Base e2e (décision du PO)** :
    `scripts/reinitialiser-base-e2e.ts` crée `erp_e2e` si elle manque, la vide et la migre ;
    refuse toute base dont le nom n'est pas `erp_e2e` ; la commande exacte est inscrite dans
    `Sandbox reset` d'`AGENTS.local.md` ; `DATABASE_URL_E2E` documentée dans `.env.example`.
11. [x] **Ancres des règles** : `securite/sessions-et-jetons.md`,
    `securite/cloisonnement-et-roles.md`, `securite/secrets-et-donnees-sensibles.md`,
    `03-core/journal.md` reçoivent leur ancre de code réelle ; `RULES-INDEX.md` à jour ;
    `docs/architecture.md` (modèle de données, commande d'installation) ; convention
    « installation » dans `AGENTS.local.md`, `install.sh` relancé.
12. [x] **Vérification finale** : suite complète, `pnpm typecheck`, `pnpm verifier`,
    relevé `docs/verif/s01-connexion-equipe.md`, commit de la story.

## Correction F1 (revue, décision du PO du 2026-12-11)
Le compteur d'AC7 lisait puis écrivait : des essais simultanés s'écrasaient (20 échecs
comptés pour 1 sur la vraie base). **Réserver avant de vérifier** : `seConnecter` appelle
d'abord `repository.reserverEssai(email, maintenant)`, une seule instruction atomique
(`INSERT … ON CONFLICT DO UPDATE … RETURNING`) qui renvoie le rang de l'essai et le verrou
en cours ; un verrou échu repart à 1. Verrou en cours, ou rang au-delà de 5 → refus sans
vérifier le mot de passe, message d'un échec ordinaire ; échec au 5e rang ou au-delà →
verrou de 15 min, jamais prolongé s'il existe ; succès → compteur effacé. Conséquence
acceptée par le PO : dans une rafale, un bon mot de passe arrivé au-delà du 5e essai est
refusé et l'identifiant reste verrouillé 15 min. Tests : `equipe.connexion.test.ts` (F1,
service) et `compteur-echecs.repository.int.test.ts` (couche) — budget 9/25.

## Run interdicts
- Aucune édition d'un test figé après le commit `test(...)` ; un test jugé faux arrête le travail.
- `package.json` et `pnpm-lock.yaml` ne changent que par `pnpm add` (tâche 1).
- `vitest.config.ts` ne change pas (son diff reste vide) ; les hooks de l'agent ne sont
  jamais coupés.
- Aucune vérification de session **uniquement** dans un `proxy.ts` ou dans l'interface : la
  vérification vit dans `exigerSession()` et le service (ADR 002, guide Next.js).
- Aucun `entrepriseId` reçu d'un formulaire ; aucune variable `NEXT_PUBLIC_*`.
- Aucun style, aucune bibliothèque d'interface (DS-06).
- Hors périmètre : création de membre, changement de rôle, désactivation, écran des
  réglages (s16) ; envoi d'e-mail ; mot de passe oublié.
- Jamais `drizzle-kit push` ; la migration générée ne se modifie pas à la main.
- Aucune trace de l'e-mail, du mot de passe, du jeton ou de son empreinte dans le journal.

## The point everything turns on
**Où se vérifie la session.** Le choix : `exigerSession()` dans `src/assemblage/session.ts`
(couche d'accès façon « DAL » du guide Next.js) appelle `lireSession` du service `equipe`,
qui relit la session **en base** à chaque requête (membre actif, non expirée), et toute
lecture métier reçoit ce contexte. Là où ça peut être faux :
1. une page qui lit des données sans appeler `exigerSession()` — à comparer avec la règle
   `cloisonnement-et-roles` et AC3 ;
2. le verrouillage AC7 qui ne compterait que les e-mails existants, révélant leur
   existence — à comparer avec AC2 et la règle `sessions-et-jetons` ;
3. la prolongation de 8 h écrite à chaque requête sans contrôle d'expiration préalable — à
   comparer avec AC5 (une session supprimée ou expirée ne se prolonge jamais).

## Files touched
`package.json`, `pnpm-lock.yaml` (par `pnpm add`), `.env.example`,
`src/core/{horloge.ts,journal.ts,env.ts,crypto/*}`, `src/core/db/{client.ts,schema.ts}`
(supprimé), `src/assemblage/schema.ts`, `drizzle.config.ts` (par le PO),
`src/modules/equipe/*` (+ `test/fabriques.ts`), `src/assemblage/{equipe.ts,session.ts}`,
`src/app/page.tsx`, `src/app/connexion/*`, `scripts/installer.ts`, `drizzle/*` (généré),
`e2e/connexion.spec.ts`, `docs/decisions/017-…`, `docs/decisions/018-…`, `docs/stories.md`
(AC7), `docs/architecture.md`, `.claude/rules/**` (ancres), `AGENTS.local.md`, `AGENTS.md`.

## Acceptance tests
| Criterion | Test (file › name) | Layer |
|---|---|---|
| AC1 | `e2e/connexion.spec.ts › AC1 — se connecter affiche le nom, le rôle et les réglages` | end-to-end — le seul de la story |
| AC2 | `src/modules/equipe/equipe.service.test.ts › AC2 — un mauvais mot de passe et un e-mail inconnu donnent le même refus, sans session` | service, faux repository |
| AC3 | `src/assemblage/session.int.test.ts › AC3 — sans session valide (absente, inconnue, expirée), la lecture d'une donnée d'entreprise est refusée côté serveur` | assemblage, vraie base |
| AC4 | `src/modules/equipe/equipe.repository.int.test.ts › AC4 — chaque requête d'un membre ignore les données d'une autre entreprise` | repository, vraie base (une assertion par requête) |
| AC5 | `src/modules/equipe/equipe.repository.int.test.ts › AC5 — après la déconnexion, l'ancienne session est refusée` | repository + service, vraie base |
| AC6 | `src/modules/equipe/equipe.repository.int.test.ts › AC6 — l'installation crée l'entreprise, le chef et les réglages par défaut (6500 c, 2000 pb), et refuse une seconde fois` | service + repository, vraie base |
| AC7 | `src/modules/equipe/equipe.service.test.ts › AC7 — 5 échecs verrouillent l'identifiant 15 min, même message, existant ou non` | service, faux repository, horloge fixe |

## Test strategy
- Tests de la couche commune (crypto : vérification d'un mauvais mot de passe, empreinte
  stable) écrits avec leur tâche, au plus 4 — aucun écrit : chaque règle est déjà tenue
  par un test d'acceptation.
- Budget : 7 tests d'acceptation + ≤ 6 tests de couche = ≤ 13 sur 25. Le chemin de
  connexion réussi côté service est un test de couche, pas un test d'acceptation (AC1 vit
  à l'écran).
- Neutralisation attendue en revue : retirer le filtre d'entreprise d'une requête fait
  rougir AC4 ; ne compter que les e-mails existants fait rougir AC7 ; ne pas supprimer la
  session à la déconnexion fait rougir AC5.
- e2e lancé une fois, au ship, sur la base dédiée `erp_e2e` remise à zéro (séquence écrite
  dans `docs/tests/s01-connexion-equipe.md`, « Lancer l'e2e ») ; le spec refuse toute autre
  base et peuple la sienne par l'installation.

## Definition of Done
- AC1 à AC7 couverts par leurs tests figés, au vert ; suite complète, `pnpm typecheck`,
  `pnpm verifier` à 0 ; relevé de vérification à jour.
- Migration dans un commit séparé ; ADR 017 et 018 écrits ; règles ancrées sur du vrai code.
- Revue passée (`Ship allowed: yes`) ; fusion sur `dev`. Déploiement : bloqué par les
  points ouverts de `docs/deployment.md` (connu, hors story).
