// Tests de couche du repository `equipe` (revue F1 de s01, puis s17, hors critères
// d'acceptation), sur la vraie base de test. La réservation d'un essai de connexion est
// atomique et ses clauses de verrou tiennent : ses appels passent par le pool, donc par
// plusieurs connexions réellement simultanées (une transaction annulée les sérialiserait
// sur une seule connexion), et le test efface lui-même la ligne de son e-mail, avant et
// après. La pose conditionnelle du verrou (s17) n'a pas besoin de simultanéité : elle
// tourne dans une transaction annulée (règle `tests-par-couche`).
import { afterAll, expect, it, vi } from "vitest";
import { creerBase } from "@/core/db/client";
import { dansUneTransactionAnnulee } from "@/core/db/test/transaction-annulee";
import { lireEnvironnement } from "@/core/env";
import { DUREE_VERROU_MS } from "./equipe.connexion";
import { creerRepositoryEquipe } from "./equipe.repository";
import { tentativesConnexion } from "./equipe.schema";
import { DEBUT, MINUTE_MS } from "./test/fabriques";

vi.mock("server-only", () => ({}));

const { db, fermer } = creerBase(lireEnvironnement().DATABASE_URL);
afterAll(fermer);

const EMAIL = "essais-simultanes@example.com";
const EMAIL_VERROU = "verrou-conditionnel@example.com";
const EMAIL_VOISIN = "voisin-sans-verrou@example.com";
const ESSAIS_SIMULTANES = 20;
const AVANT = new Date(DEBUT.getTime() - MINUTE_MS);
const APRES = new Date(DEBUT.getTime() + MINUTE_MS);
const BIEN_APRES = new Date(DEBUT.getTime() + 30 * MINUTE_MS);

/**
 * Prépare la ligne de tentatives de `EMAIL` par une insertion directe : le contrat du
 * repository n'a plus d'écriture libre du compteur (s17, F8).
 */
async function poserTentatives(echecs: number, verrouilleJusqua: Date) {
  await db
    .insert(tentativesConnexion)
    .values({ email: EMAIL, echecs, verrouilleJusqua })
    .onConflictDoUpdate({
      target: tentativesConnexion.email,
      set: { echecs, verrouilleJusqua },
    });
}

it("reserverEssai — 20 essais simultanés reçoivent les rangs 1 à 20 ; un verrou échu repart à 1, un verrou en cours est conservé", async () => {
  const repository = creerRepositoryEquipe(db);
  await repository.effacerTentatives(EMAIL);
  try {
    const essais = await Promise.all(
      Array.from({ length: ESSAIS_SIMULTANES }, () =>
        repository.reserverEssai(EMAIL, DEBUT, DUREE_VERROU_MS),
      ),
    );
    const rangs = essais.map(({ rang }) => rang).sort((a, b) => a - b);
    expect(rangs).toEqual(
      Array.from({ length: ESSAIS_SIMULTANES }, (_, index) => index + 1),
    );
    // Les 20 rangs sont bien comptés en base : l'essai suivant reçoit le 21e.
    expect(
      (await repository.reserverEssai(EMAIL, DEBUT, DUREE_VERROU_MS)).rang,
    ).toBe(ESSAIS_SIMULTANES + 1);

    // Verrou en cours à `DEBUT` : renvoyé tel quel, le rang continue.
    await poserTentatives(5, APRES);
    expect(
      await repository.reserverEssai(EMAIL, DEBUT, DUREE_VERROU_MS),
    ).toEqual({
      rang: 6,
      verrouilleJusqua: APRES,
    });

    // Verrou échu à `DEBUT` : il ne compte plus, le rang repart à 1.
    await poserTentatives(5, AVANT);
    expect(
      await repository.reserverEssai(EMAIL, DEBUT, DUREE_VERROU_MS),
    ).toEqual({
      rang: 1,
      verrouilleJusqua: null,
    });
  } finally {
    await repository.effacerTentatives(EMAIL);
  }
});

it("poserVerrouSiAbsent — pose un verrou absent, ne remplace jamais un verrou existant", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryEquipe(tx);
    await repository.reserverEssai(EMAIL_VERROU, DEBUT, DUREE_VERROU_MS);
    await repository.reserverEssai(EMAIL_VOISIN, DEBUT, DUREE_VERROU_MS);

    // Ligne sans verrou : le verrou est posé, l'essai suivant le voit.
    await repository.poserVerrouSiAbsent(EMAIL_VERROU, APRES);
    expect(
      await repository.reserverEssai(EMAIL_VERROU, DEBUT, DUREE_VERROU_MS),
    ).toEqual({
      rang: 2,
      verrouilleJusqua: APRES,
    });
    // Un autre identifiant sans verrou n'est pas touché : seul l'e-mail visé est verrouillé.
    expect(
      await repository.reserverEssai(EMAIL_VOISIN, DEBUT, DUREE_VERROU_MS),
    ).toEqual({
      rang: 2,
      verrouilleJusqua: null,
    });

    // Verrou déjà posé : un second appel ne le remplace pas, donc ne le prolonge pas.
    await repository.poserVerrouSiAbsent(EMAIL_VERROU, BIEN_APRES);
    expect(
      await repository.reserverEssai(EMAIL_VERROU, DEBUT, DUREE_VERROU_MS),
    ).toEqual({
      rang: 3,
      verrouilleJusqua: APRES,
    });
  });
});
