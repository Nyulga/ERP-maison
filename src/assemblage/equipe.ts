// Assemblage du module `equipe` : le repository sur la connexion unique, l'horloge
// réelle, et le service qui les reçoit (ADR 010). Seules les portes l'importent.
import "server-only";
import { creerHorlogeSysteme } from "@/core/horloge";
import { creerRepositoryEquipe, creerServiceEquipe } from "@/modules/equipe";
import { base } from "./base";

export const serviceEquipe = creerServiceEquipe({
  repository: creerRepositoryEquipe(base),
  horloge: creerHorlogeSysteme(),
});
