---
validated: yes
track: chore
---
# Garde-fous et rôles ZTP pour Codex

Branche `chore/codex-parite`

## Objectif
Retrouver dans Codex les contrôles, le formatage et les rôles de Claude Code pour ce dépôt.
Ne modifier ni Claude Code, ni les réglages partagés, ni les skills installés, ni la confiance de l’utilisateur.

## Critères de réussite
- Les hooks projet Codex contrôlent avant exécution les commandes et chaque chemin des patchs, y compris les déplacements. Réutiliser en lecture seule les règles existantes ou en adapter une copie. Protéger également tout .claude, CLAUDE.md, les réglages partagés et les contrôles Codex.
- Après un patch, Biome corrige les fichiers concernés dans le bon worktree et signale les erreurs restantes sans toucher aux fichiers protégés ou hors dépôt.
- Les trois rôles Codex reprennent les instructions ZTP, leurs guides respectifs dès le démarrage et les restrictions disponibles. Distinguer les restrictions effectives des consignes.
- Documenter activation, outils couverts, limites et maintenance. Aucun élargissement de permission, aucune approbation automatique.
- Les 153 fichiers de référence de la racine conservent leur contenu et leur date de dernière écriture.

## Fichiers
- Nouveaux fichiers .codex/hooks.json, .codex/hooks/, .codex/agents/, .codex/tests/, .codex/README.md
- docs/plans/codex-parite.md et docs/verif/codex-parite.md (preuve locale)
- .ztp/evidence/codex-parite/ pour les essais isolés et ignorés

## Périmètre
Aucun changement applicatif, de schéma, d’autorisation métier, de contrat API, de règle métier ou de dépendance applicative.

## Vérification
1. Tester avec Node les événements Codex simulés sur fichiers factices et comparer les décisions aux règles Claude. Couvrir .env et son exemple, Git, Husky, configurations, opérations destructrices, PowerShell, patch multiple, déplacement, chemin hors dépôt, saisie invalide et cas permis. Ne jamais exécuter les commandes interdites.
2. Vérifier formatage réel et erreur résiduelle en isolation, chemins avec espaces, sous-dossier et worktree.
3. Contrôler la configuration et la découverte par Codex local sans contourner la confiance, les trois profils, leurs guides et la présence des 32 skills. Signaler toute limite de validation réelle.
4. Contrôler le diff et comparer les empreintes SHA-256 et dates des 153 fichiers à la racine après intégration locale.

## Tâches
1. [x] Adapter les contrôles et le formatage dans les nouveaux fichiers Codex.
2. [x] Définir les trois rôles et leur contexte initial.
3. [x] Tester, documenter et consigner les résultats.
