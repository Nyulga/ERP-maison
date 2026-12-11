// Test d'acceptation du service `clients-chantiers` sur un faux repository en mémoire :
// une saisie sans nom ou sans e-mail est refusée sur le champ fautif, rien n'est
// enregistré (AC2).
import { expect, it, vi } from "vitest";
import type { Resultat } from "@/modules/equipe";
import { creerServiceClients } from "./clients-chantiers.service";
import { unContexte, uneSaisieClient } from "./test/fabriques";
import { FauxRepositoryClients } from "./test/faux-repository";

vi.mock("server-only", () => ({}));

/** Les erreurs par champ d'un refus ; `null` si la commande a réussi. */
const champsDu = (resultat: Resultat<unknown>) =>
  resultat.ok ? null : (resultat.erreur.champs ?? {});

/** Un message en français, non vide, sur ce seul champ et sur aucun autre. */
const surLeSeulChamp = (champ: string) => ({
  [champ]: expect.stringMatching(/\S/),
});

it("AC2 — sans nom ou sans e-mail, refus sur le champ fautif et rien n'est enregistré", async () => {
  const repository = new FauxRepositoryClients();
  const service = creerServiceClients({ repository });
  const contexte = unContexte();

  const sansNom = await service.creerClient(
    contexte,
    uneSaisieClient({ nom: "   " }),
  );
  const sansEmail = await service.creerClient(
    contexte,
    uneSaisieClient({ email: "" }),
  );

  expect(champsDu(sansNom)).toEqual(surLeSeulChamp("nom"));
  expect(champsDu(sansEmail)).toEqual(surLeSeulChamp("email"));
  expect(repository.clients.size).toBe(0);

  // Témoin : la même saisie, complète, est bien enregistrée au même endroit.
  const temoin = await service.creerClient(contexte, uneSaisieClient());
  expect(temoin.ok).toBe(true);
  expect(repository.clients.size).toBe(1);

  // À la modification aussi : une fiche vidée de son e-mail est refusée, l'ancienne reste.
  const id = temoin.ok ? temoin.valeur.id : "";
  const modification = await service.modifierClient(
    contexte,
    id,
    uneSaisieClient({ email: "" }),
  );
  expect(champsDu(modification)).toEqual(surLeSeulChamp("email"));
  expect(await repository.lire(contexte.entrepriseId, id)).toMatchObject({
    email: uneSaisieClient().email,
  });
});
