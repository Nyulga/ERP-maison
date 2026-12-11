# ADR 018 — Connexion, session, verrouillage et installation

- Status: accepted
- Date: 2026-12-11
- Scope: story s01-connexion-equipe

## Context

s01 livre le premier code d'authentification (ADR 001, 002, 006). Plusieurs points
restaient ouverts dans la recherche de la story : l'identifiant, la création de la
première entreprise (AC6), les valeurs par défaut des réglages, la durée de session, la
limitation des essais (le manque noté par l'ADR 006, comblé par AC7), et la brique de
hachage SHA-256 : `@oslojs/crypto`, retenu par l'ADR 006, est marqué « no longer
supported » sur npm. Le PO a tranché le 2026-12-11.

## Decision

1. **Identifiant = adresse e-mail**, normalisée en minuscules avant toute recherche,
   **unique sur toute l'instance** : à la connexion, l'entreprise n'est pas encore connue.
2. **Installation** : `pnpm exec tsx scripts/installer.ts` lit `INSTALLATION_ENTREPRISE_NOM`,
   `INSTALLATION_CHEF_NOM`, `INSTALLATION_CHEF_EMAIL`, `INSTALLATION_CHEF_MOT_DE_PASSE`
   (environnement du processus, puis `.env.local`, qui n'écrase jamais une variable déjà
   posée) et crée en une transaction l'entreprise, ses réglages et le chef d'entreprise.
   Elle refuse si une entreprise existe déjà. Le mot de passe du chef compte **au moins
   12 caractères** (`LONGUEUR_MIN_MOT_DE_PASSE`, `equipe.validation.ts`, rappelé dans
   `.env.example`) : c'est le compte qui a tous les droits. Une saisie plus courte est
   refusée avec un message sur le champ, et rien n'est créé.
3. **Réglages par défaut** : TVA 20 % (2000 points de base), taux horaire 65 € HT
   (6500 centimes).
4. **Session de 8 h glissantes** : chaque requête authentifiée repousse l'expiration de
   8 h ; une session expirée, supprimée, ou dont le membre est inactif n'est jamais
   prolongée. Cookie `session`, `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, **sans
   `Max-Age` ni `Expires`** : il vit le temps du navigateur, et l'expiration relue en base
   à chaque requête fait seule foi. Un `Max-Age` de 8 h fixes couperait une session encore
   active, car un Server Component ne peut pas réécrire le cookie à chaque requête.
5. **Verrouillage (AC7)** : après 5 échecs sur un même e-mail normalisé, existant ou non,
   les essais sont refusés 15 minutes avec le message d'un échec ordinaire. Un essai refusé
   pendant le verrou ne le prolonge pas ; une connexion réussie remet le compteur à zéro.
6. **`node:crypto` remplace `@oslojs/crypto` et `@oslojs/encoding`** (remplace ce point de
   l'ADR 006) : jeton de 32 octets aléatoires (`randomBytes`, base64url), empreinte
   SHA-256 (`createHash`). argon2id reste `@node-rs/argon2`. **Pas de `timingSafeEqual`** :
   notre code ne compare aucun secret. La session se retrouve par une égalité SQL sur
   l'empreinte SHA-256 du jeton, clé de la table — mesurer le temps de cette recherche
   n'apprend rien d'utile, puisque l'empreinte d'un jeton deviné n'est pas maîtrisable et
   qu'un jeton de 256 bits ne se devine pas ; le mot de passe est vérifié par `verify`
   d'`@node-rs/argon2`, sans comparaison écrite par nous. Un `timingSafeEqual` n'aurait
   rien à comparer.
7. **Base dédiée `erp_e2e`** pour le test de bout en bout : remise à zéro et migrée avant
   chaque passage par `pnpm exec tsx scripts/reinitialiser-base-e2e.ts`, qui refuse toute
   autre base.

## Considered options

- **Nom d'utilisateur** — écarté : à retenir en plus de l'e-mail, sans gain de sécurité.
- **Saisie interactive à l'installation, ou mot de passe généré** — écartées : non
  rejouables par l'e2e et le déploiement.
- **Session fixe de 30 jours** — écartée : une session volée resterait valable longtemps.
- **Verrouiller le compte plutôt que l'identifiant** — écarté : révélerait quels e-mails
  existent (AC2).
- **Garder `@oslojs/crypto`** — écarté : plus maintenu, alors que `node:crypto` fait les
  trois opérations sans dépendance.
- **e2e sur la base de dev ou de test** — écarté : l'installation refuse une base déjà
  installée, et un passage effacerait les données des autres.

## Consequences

Plus simple : une dépendance de moins ; l'installation et l'e2e se rejouent.

Plus difficile : `server-only` lève une erreur hors de Next.js ; le script d'installation
se relance donc avec la condition `react-server`, comme le serveur Next.js.

À surveiller : le verrouillage par identifiant n'arrête pas un essai réparti sur beaucoup
d'e-mails ; une limite par adresse IP relève d'un chore de déploiement.
