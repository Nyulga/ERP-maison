// Porte d'entrée du module `equipe` : seul fichier que l'assemblage et les autres
// modules importent (ADR 008). Le résultat typé vit dans `src/core/resultat.ts` (ADR 019) ;
// il reste réexporté ici pour que les appelants d'`equipe` ne changent pas.
export type { ErreurMetier, Resultat } from "@/core/resultat";
export { creerRepositoryEquipe } from "./equipe.repository";
export {
  creerServiceEquipe,
  type DependancesEquipe,
  type ServiceEquipe,
} from "./equipe.service";
export type {
  Accueil,
  ContexteSession,
  Installation,
  Reglages,
  Role,
  SessionOuverte,
} from "./equipe.types";
