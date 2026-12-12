# Zero to Prod dans Codex

## Première utilisation

1. Ouvrir le dépôt approuvé dans une nouvelle session de Codex local. Prévoir Node.js 24, Git et les dépendances du worktree, dont Biome.
2. Dans `/hooks`, examiner les commandes de `.codex/hooks.json` et leurs scripts. Accorder sa confiance aux trois hooks du projet uniquement après cette revue. Un hook non approuvé ne s’exécute pas.
3. Vérifier la présence de `$ztp-help` et `$ztp-status` dans `/skills`. Les réglages de l’ERP sont déjà dans `AGENTS.md` et `AGENTS.local.md`.
4. Dans une copie de travail préparée, exécuter `node --test .codex/tests/parite.mjs` pour contrôler les analyseurs et Biome sans lancer les commandes interdites. Ces essais utilisent un dépôt Git fictif sans historique dans `.ztp/evidence/codex-parite/`. Ils ne prouvent pas que la session a approuvé les hooks.

## Contrôles

- **PreToolUse** examine les commandes Bash et PowerShell transmises comme `Bash`, les chemins de `view_image` et les opérations de `apply_patch`. Un seul chemin refusé bloque le patch entier, y compris lors d’un déplacement. Les contrôles importent en lecture seule les analyseurs de `.claude/hooks/protection/`. Ils ajoutent une protection des configurations Claude et Codex et des consignes partagées. Les patchs hors dépôt et via des liens sont refusés.
- **PostToolUse** relit les chemins d’un patch et lance Biome sur les fichiers encore présents et autorisés. Une erreur résiduelle revient à l’agent. Le hook ne revient pas sur les changements déjà écrits. Une écriture directe par le shell ne déclenche pas ce formatage.
- **SubagentStart** fournit au profil nommé son contrat et ses guides complets depuis `.codex/skills/`. Si le client ne transmet pas ce contexte, le profil doit obtenir les documents avant d’agir.

| Profil | Guides chargés | Consignes |
| --- | --- | --- |
| `implementer` | `testing-doctrine`, `story-sandbox` | Exécuter le plan validé dans son worktree |
| `reviewer` | `review-antihallu`, `testing-doctrine`, `story-sandbox` | Revue indépendante et exceptions limitées au contrat |
| `stories-reviewer` | `stories-review` | Faire la revue sans écriture. Fournir les textes nécessaires au profil si la lecture est indisponible |

Les profils désactivent les applications, les plugins et les mémoires. Les deux relecteurs désactivent les demandes de permissions supplémentaires et le relecteur des stories désactive aussi le shell. Les autres permissions et le modèle sont hérités de la session. La lecture seule des relecteurs reste une consigne pour les outils encore accessibles. Un sous-agent générique ne reçoit pas automatiquement le contexte d’un profil nommé.

## Limites et maintenance

Les hooks complètent Husky, les permissions de Codex et les protections du dépôt. Les commandes construites dynamiquement, les outils distants, les appels MCP et les outils qui ne transmettent pas ces événements peuvent échapper à ces contrôles. Un contrôle lexical du shell n’isole pas le système de fichiers. Ne pas approuver une demande qui contourne un refus.

Après une mise à jour ZTP, vérifier la présence des modules Claude importés, les noms des profils et guides et relancer les essais. Revoir les définitions changées dans `/hooks`. Les fichiers spécifiques à ce projet sont séparés des skills générés.

Références utiles dans la documentation de Codex sur [les hooks](https://developers.openai.com/codex/hooks/) et [les profils de sous-agents](https://developers.openai.com/codex/subagents/).
