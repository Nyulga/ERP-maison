# Stratégie de tests · ERP maison

## Définition de fini

Une story est finie quand :

| Contrôle | Commande | Quand |
|---|---|---|
| Tests unitaires et d'intégration | `pnpm test` (`Test` du manifeste ; intégration : `docker compose up -d`) | à la fin de la story (`Full suite: execute-end`), et avant chaque push (hook) |
| Typage | `pnpm typecheck` (`Typecheck` du manifeste) | à la fin de la story, et avant chaque commit (hook) |
| Lint | `pnpm verifier` — Biome, frontières, duplication, désactivations. Pas de ligne `Lint` dans le bloc des commandes du manifeste : déclaré dans ses conventions (« Avant le commit ») | avant chaque commit (hook git) |
| Build de production | `pnpm build` (`Build` du manifeste) | avant la livraison, si une route bouge (`Build stage: ship-if-route`) ; avant chaque push (hook) |
| E2E de la story | `pnpm test:e2e <spec de la story>` (`E2E` du manifeste), base `erp_e2e` remise à zéro par `Sandbox reset` | rouge une fois avant le code, en mode tests (règle `tests.md`) ; vert avant la livraison (`E2E stage: ship`, `E2E scope: story`) |

Et quand :
- la revue ne laisse aucun défaut critique ouvert ;
- l'écran a été regardé (contrôle visuel), avec ses captures ;
- le test humain est fait pour toute story avec un écran (section « Test humain »).

## Règles à protéger

**Chaque règle métier a son test** : une story qui pose une règle l'ajoute à ce tableau, avec
son niveau et son fichier de test, dans son propre commit ; une règle métier sans test est un
défaut de revue. **Une règle, un seul niveau** : une règle qui demande deux niveaux est en fait
deux règles, et se scinde (5 et 5 bis, 7 et 7 bis). Au plus un scénario E2E par story. La
matrice des rôles vit dans un seul test, celui de la politique d'accès. Validé par le PO le
2026-12-11 ; règles 5 et 7 scindées le 2026-12-12 (chore rendu-jalon04).

| # | Règle | Si elle casse | Niveau | Fichier de test | État |
|---|---|---|---|---|---|
| 1 | Chaque requête est filtrée par l'entreprise de la session | fuite de données entre entreprises | Intégration, repository (un test par module) | `src/modules/equipe/equipe.repository.int.test.ts` (AC4), `src/modules/equipe/session-cloisonnee.repository.int.test.ts`, `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` (AC3, AC4) | existe ; à refaire dans chaque nouveau repository |
| 2 | Sans session valide, refus côté serveur | accès sans être connecté | Intégration | `src/assemblage/session.int.test.ts` | existe |
| 3 | La déconnexion tue la session | une session volée reste utilisable | Intégration | `src/modules/equipe/equipe.repository.int.test.ts` (AC5) | existe |
| 4 | Mauvais mot de passe et e-mail inconnu donnent le même refus | on devine quels comptes existent | Unitaire, service | `src/modules/equipe/equipe.service.test.ts` (AC2) | existe |
| 5 | 5 échecs en 15 min → verrou de 15 min, même pendant une rafale ; des échecs espacés de plus de 15 min ne s'additionnent pas (ADR 022) | attaque par essais répétés, ou identifiant verrouillé par des échecs anciens | Unitaire, service | `src/modules/equipe/equipe.service.test.ts` (AC7), `src/modules/equipe/equipe.connexion.test.ts` (F1), `src/modules/equipe/equipe.verrou.test.ts` (s17 AC1), `src/modules/equipe/fenetre-echecs.test.ts` (s18 AC3) | existe |
| 5 bis | Un verrou s'écrit seulement s'il est absent : jamais un verrou existant remplacé (ADR 021) | un verrou en cours raccourci par un échec suivant | Intégration, repository | `src/modules/equipe/compteur-echecs.repository.int.test.ts` (`poserVerrouSiAbsent`) | existe |
| 6 | Le rang d'un essai est réservé de façon atomique, avec sa fenêtre : chaque essai écrit son instant, jamais de remise à 1 sous un verrou en cours | des essais simultanés ou espacés contournent le verrou | Intégration | `src/modules/equipe/compteur-echecs.repository.int.test.ts`, `src/modules/equipe/purge.repository.int.test.ts` (`reserverEssai — …`) | existe |
| 6 bis | Une connexion réussie purge les sessions expirées de l'entreprise du membre (jamais d'une autre) et les tentatives périmées (jamais un verrou en cours) | tables sans limite, ou fuite entre entreprises, ou verrou effacé | Intégration | `src/modules/equipe/purge.repository.int.test.ts` (s18 AC1, AC2) | existe |
| 7 | Installation une seule fois : la seconde est refusée et ne crée rien | deux entreprises | Intégration | `src/modules/equipe/equipe.repository.int.test.ts` (AC6) | existe |
| 7 bis | L'installation pose les réglages par défaut (65,00 € HT de l'heure, TVA 20 %) | un mauvais taux sur chaque devis | E2E | `e2e/connexion.spec.ts` (65,00 €, 20 %) | existe |
| 8 | Un client sans nom ou sans e-mail est refusé | devis impossible à envoyer | Unitaire, service | `src/modules/clients-chantiers/clients-chantiers.service.test.ts` (AC2) | existe |
| 9 | E-mail client unique par entreprise | devis envoyé au mauvais client | Intégration | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` | existe |
| 10 | Normalisation sans casse ni accents | client introuvable | Unitaire, tableau de cas | `src/core/recherche.test.ts` | existe |
| 11 | Les listes sont paginées | lenteur avec beaucoup de clients | Intégration | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` | existe |
| 12 | Boucle « se connecter → accueil » | plus personne ne peut entrer | E2E, 1 scénario | `e2e/connexion.spec.ts` | existe |
| 13 | Boucle « créer un client → le voir dans la liste » | CRUD de référence cassé | E2E, 1 scénario | `e2e/clients.spec.ts` | existe |
| 14 | Calculs du devis : totaux, TVA, marge, arrondi unique | devis faux, argent perdu | Unitaire, tableau de cas | s06 | à écrire |
| 15 | Prix figés : modifier un ouvrage ou un produit ne change pas un devis existant | un devis envoyé change tout seul | Intégration | s06 | à écrire |
| 16 | Le PDF client n'a ni prix d'achat ni marge | faute commerciale grave | Unitaire, vue client du devis | s07 | à écrire |
| 17 | Un échec d'envoi laisse le devis en brouillon | devis « envoyé » jamais reçu | Unitaire, service avec faux e-mail | s07 | à écrire |
| 18 | États du devis : brouillon → envoyé → accepté/refusé → payé, et les transitions interdites (y compris pour l'agent) | lien de paiement sur un brouillon, devis envoyé modifié | Unitaire, un seul tableau de transitions | s08, s13, s14, s15 | à écrire |
| 19 | Le stock est la somme des mouvements ; une sortie au-delà du disponible est refusée | stock négatif, matériel fantôme | Intégration (accès simultanés) | s09 | à écrire |
| 20 | La confrontation au stock ne change aucun montant | devis modifié en douce | Unitaire | s10 | à écrire |
| 21 | L'import CSV n'écrase jamais un prix de vente ; un fichier illisible ne change rien | catalogue abîmé | Intégration (transaction) | s11 | à écrire |
| 22 | Matrice des rôles : administration réservée au chef, aucun outil d'administration par le MCP | un salarié se donne les droits | Unitaire, un seul test de politique d'accès | s16, s12 | à écrire |
| 23 | Jamais zéro chef d'entreprise actif | entreprise bloquée sans issue | Unitaire, service | s16 | à écrire |
| 24 | Désactiver un membre coupe sa session et ses jetons | un ancien salarié garde l'accès | Intégration | s16, s12 | à écrire |
| 25 | Jeton MCP inconnu ou révoqué refusé, cloisonné par entreprise | porte ouverte sur toutes les données | Intégration | s12 | à écrire |
| 26 | Une écriture MCP refusée ne laisse aucune donnée partielle | données à moitié créées | Intégration | s13 | à écrire |
| 27 | Lien de paiement = total TTC exact du devis | mauvais montant encaissé | Unitaire | s14 | à écrire |
| 28 | Notification de paiement : signature vérifiée, traitée une seule fois | faux paiement, double encaissement | Intégration | s15 | à écrire |
| 29 | Rendu de chaque écran | gêne visuelle, écran cassé | Contrôle visuel | — | à chaque story avec écran |
| 30 | Une saisie piégée (`'`, `--`, `;`, `%`, `_`) est stockée et cherchée comme du texte, sans erreur SQL | injection SQL, données abîmées | Intégration, repository (`securite.md`) | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` (S2) | existe |
| 31 | Toutes les migrations s'appliquent depuis zéro ; aucun schéma sans sa migration | une base neuve (CI, production) ne démarre pas, ou une colonne manque en production | Script `Test migrations` (`migrations.md`) | `scripts/verifier-migrations.ts` | existe |
| 32 | Aucun test instable : chaque test Vitest vert 5 fois, la suite E2E verte 3 passages | un rouge sans cause qu'on finit par ignorer, une vraie régression ignorée avec lui | Script `Test flaky` (`instables.md`) | `scripts/chercher-tests-instables.ts` | existe |

## Contrôles par neutralisation (leçon ST-06)

| Date | Règle neutralisée | Changement | Fichier lancé | Rouges | Restauré |
|---|---|---|---|---|---|
| 2026-12-11 | 8 — un client sans nom est refusé | `.min(1` → `.min(0` dans `src/modules/clients-chantiers/clients-chantiers.validation.ts:18`, par le PO | `src/modules/clients-chantiers/clients-chantiers.service.test.ts` | 1 (AC2, `:35`) | oui, `git diff` vide, test repassé au vert |
| 2026-12-11 | 1 — chaque requête est filtrée par l'entreprise (couche données) | filtre `eq(clients.entrepriseId, …)` retiré de `lister` (`clients-chantiers.repository.ts:107`) | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` | 4 (AC3, AC4, e-mail unique, pagination) | oui, `git diff` vide, 4 verts |
| 2026-12-11 | 13 — un client créé depuis l'écran est enregistré (couche E2E) | appel `serviceClients.creerClient` remplacé par un faux succès (`src/app/clients/actions.ts:46`) | `e2e/clients.spec.ts` (après `Sandbox reset`) | 1 (AC1 : `toHaveCount(1)`, reçu 0) | oui, `git diff` vide, spec vert |
| 2026-12-11 | 30 — saisie piégée cherchée comme du texte | `like(…)` remplacé par du SQL concaténé (`sql.raw`) dans `lister` (`clients-chantiers.repository.ts:108`) | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` | 1 (S2 : `unterminated quoted string`) | oui, `git diff` vide, 5 verts |
| 2026-12-11 | 30 — saisie piégée stockée telle quelle | échappement maison `rue.replaceAll("'", "''")` ajouté à `ligneDe` (`clients-chantiers.repository.ts:42`) | `src/modules/clients-chantiers/clients-chantiers.repository.int.test.ts` | 1 (S2 : `l''Église` relu) | oui, `git diff` vide, 5 verts |
| 2026-12-11 | 31 — aucun schéma sans sa migration | colonne `pays` ajoutée à `clients-chantiers.schema.ts` sans migration | `pnpm exec tsx scripts/verifier-migrations.ts` | code 1 (`0003_….sql` produit) | oui, `git diff` vide, code 0 |

Clone propre de `dev` (11d4342, 2026-12-11) : `pnpm install --frozen-lockfile`, `pnpm verifier`,
`pnpm typecheck`, `Test unit`, `Test reset`, `Test integration`, `Test focused`, `Test`,
`pnpm build`, `Sandbox reset` et E2E complet : tous en code 0.

Grille « tests qui mentent » passée le même jour sur les 14 fichiers : aucun test ne ment sur une
règle de ce tableau. Point faible noté : `e2e/accueil.spec.ts` vérifie en réalité la page de
connexion (redirection sans session), pas l'accueil.

## Ce qu'on ne teste pas, et pourquoi

- Rendu des pages et des composants : pas de test unitaire (règle `adapters.md`) ;
  couvert par l'E2E de la story et le contrôle visuel.
- Formatage des euros et des pourcentages (`src/app/affichage.ts`) : couvert par
  `e2e/connexion.spec.ts` (65,00 €, 20 %).
- Le journal (`src/core/journal.ts`) : risque faible, aucune règle métier.
- Les vrais envois (Brevo, prestataire de paiement) : jamais en test ; un faux adaptateur
  les remplace (prise remplaçable, `docs/choix.md`).
- Firefox et Safari : Chromium seulement (`E2E targets: chromium`), postes de bureau.

## Données de test

- Base de test : PostgreSQL 17 en local (`docker compose up -d`, ADR 023) ; `erp_test` pour
  l'intégration, chaque test dans une transaction annulée ; `erp_e2e` pour l'E2E. Jamais une
  base distante.
- Deux niveaux, une commande chacun (manifeste) : `Test unit`
  (`pnpm exec vitest run --exclude "**/*.int.test.ts"`, sans base) et `Test integration`
  (`pnpm exec vitest run .int.test.ts`, sur `erp_test`). `Test` lance les deux.
- Réinitialisation de `erp_test` : `pnpm exec tsx scripts/reinitialiser-base-test.ts`
  (`Test reset`, `DATABASE_URL_TEST`) — vide, migre, puis seed par la couche données (deux
  entreprises, deux chefs, trois clients chacune : `donnees-de-test.md`) ; refuse toute autre
  base que `erp_test` d'un serveur local. Un test d'intégration reste vert avec ou sans ce seed.
- Base jetable `erp_migrations` : créée, migrée depuis zéro puis supprimée par `Test migrations`
  (`scripts/verifier-migrations.ts`, même serveur local que `erp_test`, `migrations.md`).
- Réinitialisation de `erp_e2e` : `pnpm exec tsx scripts/reinitialiser-base-e2e.ts`
  (`Sandbox reset`, refuse toute autre base que `erp_e2e`). `Test flaky` la remet à zéro avant
  chacun de ses 3 passages E2E (`instables.md`) : jamais deux passages sur la même base.
- Comptes de test : `COMPTE_E2E` (`e2e/compte-e2e.ts`), installé une seule fois par
  `e2e/installation.setup.ts` ; comptes du seed de `erp_test` (`donnees-de-test.md`) ;
  fabriques fictives de chaque module (`src/modules/<domaine>/test/fabriques.ts`, domaine
  `example.com`).

## Test humain

- Avant de livrer une story avec un écran : faire le parcours soi-même (créer, se tromper,
  corriger) et relire les textes affichés.
- À partir de s07 : relire un vrai PDF de devis avant chaque livraison qui le touche.
