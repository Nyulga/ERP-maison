/**
 * Frontières entre les couches et les modules (ADR 008).
 * Vérifié par : pnpm boundaries
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: "pas-de-cycle",
      severity: "error",
      comment: "Aucune dépendance circulaire.",
      from: {},
      to: { circular: true },
    },
    {
      name: "core-independant",
      severity: "error",
      comment:
        "La couche commune n'importe ni les modules, ni les écrans, ni les adaptateurs.",
      from: { path: "^src/core/" },
      to: { path: "^src/(modules|app|adapters)/" },
    },
    {
      name: "modules-sans-ecrans",
      severity: "error",
      comment: "Un module métier n'importe jamais la porte « écrans ».",
      from: { path: "^src/modules/" },
      to: { path: "^src/app/" },
    },
    {
      name: "adaptateurs-isoles",
      severity: "error",
      comment: "Un adaptateur n'importe ni les modules ni les écrans.",
      from: { path: "^src/adapters/" },
      to: { path: "^src/(modules|app)/" },
    },
    {
      name: "module-par-son-index",
      severity: "error",
      comment: "Un module n'en importe un autre que par son index.ts.",
      from: { path: "^src/modules/([^/]+)/" },
      to: {
        path: "^src/modules/([^/]+)/(?!index[.]ts$)",
        pathNot: "^src/modules/$1/",
      },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
  },
};
