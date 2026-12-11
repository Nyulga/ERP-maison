// Assemblage du module `clients-chantiers` : le repository sur la connexion unique, et le
// service qui le reçoit (ADR 010). Seules les portes l'importent.
import "server-only";
import {
  creerRepositoryClients,
  creerServiceClients,
} from "@/modules/clients-chantiers";
import { base } from "./base";

export const serviceClients = creerServiceClients({
  repository: creerRepositoryClients(base),
});
