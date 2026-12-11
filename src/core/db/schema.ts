// Point d'entrée du schéma Drizzle : réexporte les tables de chaque module, pour que
// la connexion et les migrations voient toutes les tables à un seul endroit.
// Exemple, ajouté par la story qui crée le module :
//   export * from "@/modules/equipe/equipe.schema";
export {};
