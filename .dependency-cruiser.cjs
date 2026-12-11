/**
 * Frontières entre les couches et les modules (ADR 008, ADR 010).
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
    {
      name: "ecrans-sans-base",
      severity: "error",
      comment:
        "Un écran n'importe ni la base ni un repository. Passe par un service.",
      from: { path: "^src/app/" },
      to: { path: "^src/core/db/|[.]repository[.]ts$" },
    },
    {
      name: "ecrans-sans-connexion",
      severity: "error",
      comment:
        "Un écran n'importe ni la connexion assemblée (src/assemblage/base.ts), " +
        "ni pg, ni drizzle-orm : il appelle un service déjà assemblé (ADR 012).",
      from: { path: "^src/app/" },
      to: {
        path: "^src/assemblage/base[.]ts$|(^|/)node_modules/(pg|drizzle-orm)/",
      },
    },
    {
      name: "module-sans-infrastructure",
      severity: "error",
      comment:
        "Dans un module, seuls le repository et le schéma (et les tests du " +
        "repository) touchent l'infrastructure : aucun autre fichier (service, " +
        "index, quel que soit son nom ou son extension) n'importe drizzle-orm, pg, " +
        "src/core/db/, un adaptateur ni src/assemblage/ (ADR 010, 012, 013).",
      from: {
        path: "^src/modules/",
        pathNot:
          "[.](repository|schema)[.]ts$|[.]repository([.]int)?[.]test[.]ts$",
      },
      to: {
        path: "^src/(core/db|adapters|assemblage)/|(^|/)node_modules/(pg|drizzle-orm)/",
      },
    },
    {
      name: "assemblage-depuis-les-portes",
      severity: "error",
      comment:
        "Seules les portes (src/app/) et les tests importent src/assemblage/, " +
        "le seul endroit où les dépendances sont créées et assemblées (ADR 010).",
      from: {
        path: "^src/(modules|core|adapters)/",
        pathNot: "[.]test[.]ts$",
      },
      to: { path: "^src/assemblage/" },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
  },
};
