// Outil des tests d'intégration : exécute un test dans une transaction toujours
// annulée, pour que la base de test reste vide après chaque test (règle
// `tests-par-couche`). Toute autre erreur, dont un échec d'assertion, remonte.
import type { Base, Transaction } from "../client";

class AnnulationVoulue extends Error {}

export async function dansUneTransactionAnnulee(
  db: Base,
  corps: (tx: Transaction) => Promise<void>,
): Promise<void> {
  let annulee = false;
  try {
    await db.transaction(async (tx) => {
      await corps(tx);
      throw new AnnulationVoulue("Annulation voulue de la transaction de test");
    });
  } catch (erreur) {
    if (!(erreur instanceof AnnulationVoulue)) throw erreur;
    annulee = true;
  }
  if (!annulee) throw new Error("La transaction de test n'a pas été annulée.");
}
