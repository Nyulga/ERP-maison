// Porte d'entrée du module `equipe` : seul fichier que l'assemblage et les autres
// modules importent (ADR 008).
export { creerRepositoryEquipe } from "./equipe.repository";
export {
  creerServiceEquipe,
  type DependancesEquipe,
  type ServiceEquipe,
} from "./equipe.service";
export type {
  Accueil,
  ContexteSession,
  ErreurMetier,
  Installation,
  Reglages,
  Resultat,
  Role,
  SessionOuverte,
} from "./equipe.types";
