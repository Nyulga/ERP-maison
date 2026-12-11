# ADR 021 — Rang réservé avant vérification, verrou posé aussi au refus

- Status: accepted (complète l'ADR 018, point 5, qui reste inchangé)
- Date: 2026-12-11
- Scope: story s17-fix-verrou-perpetuel (issue #7)

## Context

L'ADR 018, point 5, dit : après 5 échecs sur un même e-mail normalisé, les essais sont
refusés 15 minutes ; un essai refusé pendant le verrou ne le prolonge pas. La revue de
s01 (constat F1) a montré qu'une rafale d'essais simultanés contournait ce plafond. Le PO
a alors décidé, le 2026-12-11, de **réserver le rang de chaque essai avant de vérifier le
mot de passe** ; cette décision n'était écrite dans aucun ADR (constat F7).

La revue de correction de s01 (constat F6) a ensuite trouvé un défaut de cette conception :
le verrou n'était écrit que par l'essai du 5e rang, **après** argon2. Si cet essai
s'interrompt avant (base injoignable, redémarrage), la ligne reste à 5 échecs ou plus sans
verrou ; chaque essai suivant reçoit un rang plus grand et est refusé sans vérification,
et rien ne remet le compteur à zéro. L'identifiant est refusé pour toujours, bon mot de
passe compris. L'ADR 018 est immuable : ce qui le complète vient ici.

## Decision

1. **Le rang d'un essai est réservé avant la vérification**, en une seule instruction
   atomique (`reserverEssai`). Un verrou échu remet le rang à 1.
2. **Au-delà du 5e essai d'une fenêtre, l'essai est refusé sans vérification**, avec le
   message d'un échec ordinaire, même avec le bon mot de passe.
3. **Le verrou de 15 minutes est posé aussi par un refus** : un essai refusé au-delà du
   5e rang alors que l'identifiant n'a aucun verrou pose le verrou, à partir de son
   propre instant. L'échec vérifié au 5e rang le pose comme avant.
4. **Le verrou n'est jamais prolongé** : les deux écritures passent par la même écriture
   conditionnelle, `poserVerrouSiAbsent` — `UPDATE tentatives_connexion SET
   verrouille_jusqua = $1 WHERE email = $2 AND verrouille_jusqua IS NULL`. Un verrou
   existant n'est jamais remplacé, y compris quand un refus rapide a posé le verrou avant
   que l'essai du 5e rang ait fini argon2. La durée est calculée par le service, jamais
   par le repository.

## Considered options

- **Poser le verrou au refus, par une écriture conditionnelle** — retenue : une seule
  instruction, aucune migration, et le verrou en cours reste intouchable.
- **Remettre le compteur à zéro quand la ligne dépasse 5 sans verrou** — rejetée : un
  attaquant obtiendrait de nouveaux essais au lieu d'un verrou.
- **Écrire le verrou du 5e rang dans la réservation, avant argon2** — rejetée : le seuil
  (5) et la durée (15 min) passeraient du service au repository, qui ne porte aucune règle
  métier (règle `principes`, contrat de `reserverEssai`).
- **Écriture inconditionnelle du verrou à chaque refus** — rejetée : chaque essai refusé
  prolongerait le verrou, ce que l'ADR 018 interdit (s01 AC7).
- **Réécrire l'ADR 018** — rejetée : un ADR accepté est immuable.

## Consequences

- Un essai interrompu au 5e rang ne coûte plus qu'un verrou ordinaire de 15 minutes,
  compté à partir du refus suivant.
- `lireTentatives` et `enregistrerTentatives` sortent du contrat du repository : plus
  aucune écriture libre du compteur (constat F8).
- À surveiller : sans sa clause `email`, l'écriture verrouillerait tous les identifiants
  sans verrou ; le test de couche `compteur-echecs.repository.int.test.ts` tient les deux
  clauses sur la vraie base.
