// Porte d'entrée du module `clients-chantiers` : seul fichier que l'assemblage et les
// écrans importent (ADR 008).
export { creerRepositoryClients } from "./clients-chantiers.repository";
export {
  creerServiceClients,
  type ServiceClients,
} from "./clients-chantiers.service";
export type { Client, PageDeClients } from "./clients-chantiers.types";
