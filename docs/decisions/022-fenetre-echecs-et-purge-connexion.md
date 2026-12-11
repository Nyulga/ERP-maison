# ADR 022 — Fenêtre de 15 minutes du compteur d'échecs, purge à chaque connexion réussie

- Status: accepted (complète l'ADR 018, point 5, et l'ADR 021, qui restent inchangés)
- Date: 2026-12-11
- Scope: story s18-fix-purge-connexion (issue #6, constat F5 de la revue de s01)

## Context

La revue de s01 (constat F5) a relevé que ni les sessions expirées ni les lignes de
`tentatives_connexion` ne sont jamais supprimées : les deux tables grossissent sans limite.
En préparant la correction, un second défaut est apparu : `tentatives_connexion` ne porte
aucune date d'essai. Le compteur d'échecs ne repart à zéro que sur un verrou échu ou une
connexion réussie ; 3 échecs un mois donné et 2 le mois suivant verrouillent l'identifiant.
Le PO a décidé, le 2026-12-11, d'une purge à chaque connexion réussie et d'une fenêtre de
15 minutes pour le compteur. Les ADR 018 et 021 sont immuables : ce qui les complète vient ici.

## Decision

1. **Colonne `dernier_essai`** (`timestamptz NOT NULL DEFAULT now()`) sur
   `tentatives_connexion`, écrite à chaque essai par `reserverEssai`, dans la même
   instruction atomique (migration `0002`).
2. **Fenêtre du compteur : 15 minutes, la durée du verrou** (`DUREE_VERROU_MS`, une seule
   constante). Sans verrou en cours, un dernier essai antérieur ou égal à `maintenant −
   15 min` ne compte plus : le rang repart à 1. **Jamais sous un verrou en cours**, qui
   reste renvoyé tel quel et jamais prolongé (ADR 021). Un verrou échu remet toujours le
   rang à 1. La fenêtre est un paramètre obligatoire de `reserverEssai` : la durée reste au
   service, jamais au repository.
3. **Purge à chaque connexion réussie, avant d'ouvrir la session neuve**
   (`purgerApresConnexion`), deux suppressions dans une seule transaction :
   - les sessions `expire_le <= maintenant` **de l'entreprise du membre** seulement
     (règle `cloisonnement-et-roles`) ;
   - les tentatives au verrou échu (`verrouille_jusqua <= maintenant`), ou sans verrou au
     dernier essai sorti de la fenêtre. Cette table n'a pas d'entreprise, par construction
     (ne jamais révéler qu'un e-mail existe) : sa purge vaut pour toute l'instance.
4. **Une panne de base pendant la purge fait échouer la connexion** (exception), comme
   toute écriture ; ce n'est pas un refus métier.

## Considered options

- **Purge à la connexion réussie** — retenue (décision du PO) : aucun planificateur à
  déployer, le coût est porté par un événement rare et déjà authentifié.
- **Tâche planifiée ou script de nettoyage** — rejetée par le PO : une infrastructure de
  plus à faire tourner et à surveiller, pour deux tables petites.
- **Purge des sessions de toute l'instance** — rejetée : une écriture déclenchée par un
  membre ne touche que les données de son entreprise.
- **Une seconde constante pour la fenêtre** — rejetée : elle vaudrait la durée du verrou ;
  deux valeurs égales finissent par diverger.
- **Fenêtre appliquée aussi sous verrou en cours** — rejetée : elle effacerait un verrou
  avant son terme (s01 AC7, ADR 021).
- **Calculer la fenêtre en mémoire après lecture** — rejetée : la réservation doit rester
  une seule instruction atomique (revue F1 de s01).

## Consequences

- Des échecs espacés de plus de 15 minutes ne verrouillent plus un identifiant ; 5 échecs
  dans la fenêtre le verrouillent comme avant.
- Les deux tables restent bornées tant que des membres se connectent ; une instance sans
  aucune connexion ne purge rien (acceptable : aucune croissance sans activité non plus,
  hors essais en échec).
- À surveiller : sans `dernier_essai = maintenant` dans le `SET`, un compteur repartirait à
  1 dès 15 minutes après le premier essai, quels que soient les suivants (5 échecs à 5 min
  d'intervalle ne verrouilleraient jamais) ; le test de couche de
  `purge.repository.int.test.ts` le tient sur la vraie base, comme la clause d'entreprise
  de la purge des sessions et la clause du verrou échu.
