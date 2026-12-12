"use server";
// Action factice des formulaires de la page jetable `/design-system` (leçon DS-03) : les
// blocs de formulaire exigent une action, celle-ci ne lit rien, n'écrit rien et ne renvoie
// rien. Aucune donnée d'entreprise n'est touchée. À supprimer avec la page.

/** Reçoit l'envoi d'un formulaire de démonstration et l'ignore volontairement. */
export async function actionFactice(): Promise<void> {
  // Rien à faire : la page montre les états des formulaires, pas leur traitement.
}
