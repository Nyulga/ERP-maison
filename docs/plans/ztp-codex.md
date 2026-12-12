---
validated: yes
track: chore
---
# Installation de Zero to Prod pour Codex

Branche `chore/ztp-codex`

## Objectif
Installer la version 13bb927 pour Codex dans ce dépôt en préservant intégralement Claude Code et les réglages partagés.

## Critères de réussite
Les 22 commandes, 7 guides et 3 rôles du manifeste ont chacun un SKILL.md valide pour Codex.
Les 79 fichiers protégés conservent leur contenu et leur date de dernière écriture.
Seuls les nouveaux fichiers Codex et ce plan sont versionnés.

## Fichiers
- .codex/ (sortie Codex du générateur et métadonnées ZTP)
- .agents/skills/ si nécessaire pour la découverte par Codex
- docs/plans/ztp-codex.md et docs/verif/ztp-codex.md (preuve locale)
- .ztp/evidence/ztp-codex/ (générateur officiel et essai isolé, ignorés)

## Périmètre
Aucun changement du produit, du schéma, des autorisations, des contrats API, des règles métier ou des dépendances applicatives.

## Vérification
Comparer le manifeste aux noms et descriptions des 32 skills, contrôler la présence de ztp-help et ztp-status, vérifier les chemins Git ajoutés et comparer les empreintes SHA-256 et dates des 79 fichiers protégés avant et après intégration.

## Tâches
1. [x] Utiliser le générateur officiel 13bb927 en environnement isolé sur les seules entrées du manifeste en lecture seule.
2. [x] Installer uniquement les fichiers Codex manquants et vérifier les critères.
