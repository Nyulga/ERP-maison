# Deployment — ERP maison

> Defined once by /ztp-architect. Read by /ztp-ship after every merge. The commands quoted
> here are the ones in the "Project commands" block of AGENTS.local.md.

## Environments

Décision : ADR 009. Hébergeur Scaleway, région Paris (`fr-par`).

| Environment | URL / access point / registry | Deployed from | Configuration and secrets |
|---|---|---|---|
| production | **à créer** — Serverless Container Scaleway + Managed PostgreSQL | `main` (atteinte par pull request depuis `dev`) | variables d'environnement du conteneur Scaleway (`DATABASE_URL`, puis clés Brevo et paiement) ; jamais dans Git |
| préprod | **à créer** — même montage, base séparée | `dev` (où `/ztp-ship` fusionne chaque story) | idem, avec ses propres valeurs |
| local | `http://localhost:3000` — `pnpm dev` ; base `docker compose up -d` | poste de travail | `.env.local`, copié de `.env.example` |

## Deployment trigger

**Reporté par décision du porteur de projet (PO, 2026-12-12).** Le développement et la
validation se font en local pour l'instant. L'image de production est déjà construite et
testée : `docker build` puis `docker run` réussissent sans base au moment du build, et
l'image démarrée répond `307` vers `/connexion` (chore `rendu-jalon04`, 2026-12-12). La
création des environnements Scaleway, le déploiement automatisé et le rollback viendront
plus tard. Enchaînement prévu, à écrire et vérifier :

1. construire l'image avec le `Dockerfile` du dépôt ;
2. la pousser dans le Container Registry Scaleway ;
3. appliquer les migrations (`pnpm db:migrate`) sur la base de l'environnement ;
4. déployer la nouvelle image sur le Serverless Container.

Déclencheur visé : automatique à chaque fusion sur `dev` (préprod) et sur `main`
(production), par exemple via GitHub Actions. Ni l'outil, ni les commandes Scaleway, ni
l'accès réseau de l'étape 3 à la base ne sont décidés.

`/ztp-ship` fusionne dans `dev` : son déploiement et son smoke test visent donc la
**préprod**. La production suit la pull request `dev → main`, décidée par le PO, avec le
même smoke test.

## Smoke test

À rendre exécutable quand l'environnement existe. Vérifications minimales :
1. `GET /` sans session répond `307` vers `/connexion` (comportement constaté sur l'image
   Docker de production, 2026-12-12) ;
2. `GET /connexion` répond `200` et la page a le titre « ERP Audiovisuel » ;
3. une connexion avec un compte de vérification aboutit (redirection vers l'accueil).

## Rollback

**Point ouvert.** Principe : redéployer l'image précédente sur le Serverless Container
(chaque image est conservée dans le registre avec son étiquette). Commande exacte à
écrire avec l'enchaînement de déploiement.

What a rollback does NOT undo:
- **migrations de schéma** : une migration appliquée reste appliquée. Une migration qui
  supprime ou renomme une colonne se découpe en deux livraisons (ajouter, puis retirer
  plus tard), pour que l'image précédente fonctionne encore sur le nouveau schéma ;
- **données écrites** entre le déploiement et le retour arrière : elles restent en base ;
- **e-mails envoyés** (s07, s14) : partis, irrécupérables ;
- **liens de paiement créés** chez le prestataire (s14) : à invalider chez lui si besoin.

## Open points

Reportés par décision du PO (2026-12-12), validation en local en attendant. Bloquants pour
`/ztp-ship` (il s'arrête après la fusion tant qu'ils sont ouverts) :
- compte et projet Scaleway, conteneurs et bases préprod/production à créer ;
- enchaînement de déploiement (outil, commandes, accès réseau à la base pour les
  migrations) ;
- commande de rollback ;
- smoke test sous forme de commande.

Non bloquants aujourd'hui :
- nom de domaine et certificat ;
- tarifs et instance minimale Scaleway à vérifier sur scaleway.com ;
- garder une instance allumée en permanence (pas de démarrage lent) ou non ;
- domaine d'envoi Brevo (SPF, DKIM) — avant s07 ;
- prestataire de paiement — avant s14.
