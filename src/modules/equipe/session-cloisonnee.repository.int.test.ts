// Cloisonnement de la lecture d'une session sur la vraie base de test : la jointure de
// `lireSession` exige que l'entreprise de la session soit celle de son membre (s01 F3,
// issue #5). Les autres requêtes sont couvertes par `equipe.repository.int.test.ts`.
import { afterAll, expect, it, vi } from "vitest";
import { creerBase } from "@/core/db/client";
import { dansUneTransactionAnnulee } from "@/core/db/test/transaction-annulee";
import { lireEnvironnement } from "@/core/env";
import { creerRepositoryEquipe } from "./equipe.repository";
import { DEBUT, HEURE_MS, uneInstallation } from "./test/fabriques";

vi.mock("server-only", () => ({}));

const { db, fermer } = creerBase(lireEnvironnement().DATABASE_URL);
afterAll(fermer);

const EXPIRATION = new Date(DEBUT.getTime() + 8 * HEURE_MS);

function installationDe(nom: string, email: string) {
  const base = uneInstallation();
  return uneInstallation({
    entreprise: { nom },
    chef: { ...base.chef, email },
  });
}

it("une session dont l'entreprise n'est pas celle de son membre est lue comme absente", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryEquipe(tx);
    const a = await repository.installer(
      installationDe("Studio A Démo", "chef-a@example.com"),
    );
    const b = await repository.installer(
      installationDe("Studio B Démo", "chef-b@example.com"),
    );
    await repository.creerSession({
      empreinte: "empreinte-coherente-a",
      ...a,
      expireLe: EXPIRATION,
    });
    await repository.creerSession({
      empreinte: "empreinte-incoherente",
      membreId: a.membreId,
      entrepriseId: b.entrepriseId,
      expireLe: EXPIRATION,
    });

    // Témoin : la session cohérente est bien lue.
    expect(await repository.lireSession("empreinte-coherente-a")).toMatchObject(
      a,
    );
    // Membre de A, entreprise de B : la jointure la refuse.
    expect(await repository.lireSession("empreinte-incoherente")).toBeNull();
  });
});
