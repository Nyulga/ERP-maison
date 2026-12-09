# ADR 003 — Données : PostgreSQL, Drizzle, migrations SQL versionnées

- Status: accepted
- Date: 2026-12-09
- Scope: framing

## Contexte

Il faut choisir où vivent les données, comment le code leur parle, et comment la
structure de la base évolue sans casser l'existant.

Ce que disent le brief, le PRD, le découpage et les ADR précédents :

| Source | Ce que ça exige |
|---|---|
| Brief 4.1, PRD | une instance dédiée, une base dédiée, **hébergée en France** |
| PRD « horizon SaaS » | chaque donnée porte son entreprise dès le départ |
| stories.md | données très liées : client → chantier → devis → lignes → produits → stock |
| s13 AC6 | une écriture refusée ne laisse **aucune donnée partielle** : il faut des transactions |
| s09 | la quantité en stock n'est jamais saisie à deux endroits : elle découle des mouvements |
| ADR 001 | sessions et jetons sont stockés en base et relus à chaque requête |
| ADR 002 | le filtre par entreprise est appliqué par la couche commune, pas recopié partout |
| `choix.md`, Architecture | un monolithe modulaire, une base, un déploiement ; 3 à 4 utilisateurs |
| AGENTS.md | une migration est une étape à part : un commit séparé, et la story passe en parcours `full` |

La stack n'est pas encore choisie (`/ztp-architect`). Cette décision suppose une stack
en **TypeScript** : c'est un prérequis qu'elle transmet à `/ztp-architect`.

## Décision

**Base : PostgreSQL.** Une base dédiée à l'instance, hébergée en France, de préférence
en service géré par l'hébergeur (sauvegardes et mises à jour comprises).

**ORM : Drizzle.** Le schéma est écrit en TypeScript ; les requêtes restent proches du
SQL. Le filtre par entreprise est posé une seule fois dans la couche commune.

**Migrations : drizzle-kit.**
- `drizzle-kit generate` compare le schéma à l'état précédent et écrit un fichier
  `migration.sql`, sans toucher à la base ;
- ce fichier est versionné dans Git et relu en revue comme le reste du code ;
- au déploiement, `migrate` applique seulement les migrations pas encore appliquées,
  en s'appuyant sur l'historique qu'il garde dans la base ;
- **jamais de `push`** (synchronisation directe du schéma) sur la base de production.

Source vérifiée : documentation officielle de Drizzle (pages `migrations` et `faq`),
consultée le 2026-12-09.

## Options considérées

### Base de données

| Option | Données liées + transactions | Horizon SaaS | Sauvegardes gérées en France | Verdict |
|---|---|---|---|---|
| **PostgreSQL** | oui | oui | proposé par plusieurs hébergeurs (à vérifier) | **retenue** |
| SQLite | oui | limité : un seul fichier, une seule machine | non, à organiser soi-même | écartée |
| MySQL / MariaDB | oui | oui | oui | écartée |
| MongoDB | non : pas de jointures naturelles | oui | variable | écartée |

- **SQLite** — écartée parce qu'elle tient très bien 4 utilisateurs, mais qu'elle se
  prête mal à l'horizon SaaS et laisse les sauvegardes à notre charge.
- **MySQL / MariaDB** — écartée parce qu'elle fonctionnerait, sans rien apporter de
  plus que PostgreSQL ici.
- **MongoDB** — écartée parce que les données du devis et du stock sont relationnelles :
  les liens et les transactions seraient à refaire à la main.

### ORM

| Option | Lisibilité de ce qui part en base | Vérification des types | Poids | Verdict |
|---|---|---|---|---|
| **Drizzle** | forte : requêtes proches du SQL | oui | léger | **retenue** |
| Prisma | moyenne : sa propre syntaxe de requête | oui | plus lourd, son propre langage de schéma | écartée |
| SQL à la main | totale | non | aucun | écartée |

- **Prisma** — écarté de peu : c'est une bonne alternative, mais il ajoute un langage
  de schéma à part et une couche plus épaisse entre le code et la base.
- **SQL à la main** — écarté parce que rien ne vérifie qu'une colonne existe : plus
  d'erreurs, et le filtre par entreprise plus facile à oublier.

### Migrations

| Option | Traçable | Relue en revue | Rejouable sur une base vide | Verdict |
|---|---|---|---|---|
| **Fichiers SQL générés, versionnés, appliqués au déploiement** | oui | oui | oui | **retenue** |
| `push` direct du schéma | non | non | non | écartée |
| Modifications à la main sur la base | non | non | non | écartée |

- **`push` direct** — écarté parce qu'il synchronise la base sans laisser de fichier :
  rien à relire, et un renommage mal compris peut supprimer des données.
- **Modifications à la main** — écartées parce qu'elles sont impossibles à rejouer
  sur une base de test ou sur une deuxième instance (horizon SaaS).

## Conséquences

Plus simple :
- un seul langage, TypeScript, du schéma jusqu'aux écrans ;
- chaque changement de structure est un fichier lisible dans la PR de sa story ;
- la suite de migrations reconstruit une base de test vide : les tests d'intégration
  tournent sur une vraie base PostgreSQL ;
- les transactions couvrent s13 AC6 et les mouvements de stock.

Plus difficile :
- il faut un PostgreSQL en local pour développer et tester (en général un conteneur) ;
- une migration doit être relue avec attention : supprimer ou renommer une colonne
  peut détruire des données.

À surveiller :
- choisir l'hébergeur en vérifiant qu'il propose PostgreSQL géré, en France, avec
  sauvegardes — **non vérifié à ce jour** ;
- décrire le retour arrière d'une migration dans `docs/deployment.md` ;
- chaque nouvelle table de données d'entreprise porte l'entreprise, sans exception ;
- si la stack retenue à `/ztp-architect` n'est pas en TypeScript, cette décision est
  à remplacer par un nouvel ADR.
