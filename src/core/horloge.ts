// Horloge injectable : le code métier lit l'heure par elle, jamais par `new Date()`,
// pour que les tests fixent le temps (règle `montants-et-dates`).
export type Horloge = {
  /** L'instant présent, en UTC. */
  maintenant(): Date;
};

/** L'horloge réelle, branchée par l'assemblage ; les tests en passent une fixe. */
export function creerHorlogeSysteme(): Horloge {
  return { maintenant: () => new Date() };
}
