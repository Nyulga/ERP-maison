// Point d'entrée du schéma Drizzle, lu par `drizzle-kit` (`drizzle.config.ts`) pour
// générer les migrations : réexporte les tables de chaque module, à un seul endroit. Il
// vit dans l'assemblage, seul lieu hors des portes qui voit tous les modules, pour que
// `src/core/` n'en importe aucun (règle `core-independant`). Lu hors de Next.js : pas de
// `server-only` ici. La table `entreprises`, unité du cloisonnement, vit dans la couche
// commune (ADR 019).
export * from "@/core/db/entreprises.schema";
export * from "@/modules/clients-chantiers/clients-chantiers.schema";
export * from "@/modules/equipe/equipe.schema";
