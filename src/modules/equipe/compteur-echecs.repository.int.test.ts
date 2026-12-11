// Test de couche du repository `equipe` (revue F1, hors critères d'acceptation) : la
// réservation d'un essai de connexion est atomique sur la vraie base de test, et ses
// clauses de verrou tiennent. Les appels passent par le pool, donc par plusieurs
// connexions réellement simultanées : une transaction annulée les sérialiserait sur une
// seule connexion. Le test efface lui-même la ligne de son e-mail, avant et après.
import { afterAll, expect, it, vi } from "vitest";
import { creerBase } from "@/core/db/client";
import { lireEnvironnement } from "@/core/env";
import { creerRepositoryEquipe } from "./equipe.repository";
import { DEBUT, MINUTE_MS } from "./test/fabriques";

vi.mock("server-only", () => ({}));

const { db, fermer } = creerBase(lireEnvironnement().DATABASE_URL);
afterAll(fermer);

const EMAIL = "essais-simultanes@example.com";
const ESSAIS_SIMULTANES = 20;
const AVANT = new Date(DEBUT.getTime() - MINUTE_MS);
const APRES = new Date(DEBUT.getTime() + MINUTE_MS);

it("reserverEssai — 20 essais simultanés reçoivent les rangs 1 à 20 ; un verrou échu repart à 1, un verrou en cours est conservé", async () => {
  const repository = creerRepositoryEquipe(db);
  await repository.effacerTentatives(EMAIL);
  try {
    const essais = await Promise.all(
      Array.from({ length: ESSAIS_SIMULTANES }, () =>
        repository.reserverEssai(EMAIL, DEBUT),
      ),
    );
    const rangs = essais.map(({ rang }) => rang).sort((a, b) => a - b);
    expect(rangs).toEqual(
      Array.from({ length: ESSAIS_SIMULTANES }, (_, index) => index + 1),
    );
    expect((await repository.lireTentatives(EMAIL))?.echecs).toBe(
      ESSAIS_SIMULTANES,
    );

    // Verrou en cours à `DEBUT` : renvoyé tel quel, le rang continue.
    await repository.enregistrerTentatives({
      email: EMAIL,
      echecs: 5,
      verrouilleJusqua: APRES,
    });
    expect(await repository.reserverEssai(EMAIL, DEBUT)).toEqual({
      rang: 6,
      verrouilleJusqua: APRES,
    });

    // Verrou échu à `DEBUT` : il ne compte plus, le rang repart à 1.
    await repository.enregistrerTentatives({
      email: EMAIL,
      echecs: 5,
      verrouilleJusqua: AVANT,
    });
    expect(await repository.reserverEssai(EMAIL, DEBUT)).toEqual({
      rang: 1,
      verrouilleJusqua: null,
    });
  } finally {
    await repository.effacerTentatives(EMAIL);
  }
});
