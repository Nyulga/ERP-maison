// Messages de commit : Conventional Commits, types limités à ceux du projet (ADR 011).
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      ["feat", "fix", "test", "chore", "docs", "refactor"],
    ],
  },
};
