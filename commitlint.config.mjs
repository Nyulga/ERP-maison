// Messages de commit : Conventional Commits, types limités à ceux du projet (ADR 011 ;
// `revert` ajouté par l'ADR 013 pour les annulations de `git revert`).
// `defaultIgnores: false` : « fixup! … », « Merge … » ou « Revert … » passent aussi le
// contrôle, au lieu d'être acceptés sans lecture (ADR 012).
export default {
  defaultIgnores: false,
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      ["feat", "fix", "test", "chore", "docs", "refactor", "revert"],
    ],
  },
};
