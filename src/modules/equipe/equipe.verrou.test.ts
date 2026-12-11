// Test d'acceptation de s17 (issue #7) sur le service `equipe`, faux repository en
// mémoire et horloge fixe : un essai interrompu au 5e rang, avant d'écrire son verrou,
// ne laisse pas l'identifiant refusé pour toujours.
import { expect, it, vi } from "vitest";
import { hacherMotDePasse } from "@/core/crypto/mot-de-passe";
import { creerServiceEquipe } from "./equipe.service";
import {
  MINUTE_MS,
  uneEntreprise,
  uneHorlogeReglable,
  unMembre,
} from "./test/fabriques";
import { FauxRepositoryEquipe } from "./test/faux-repository";

vi.mock("server-only", () => ({}));

const EMAIL = "dominique@example.com";
const MOT_DE_PASSE = "mot-de-passe-de-demo-2";
const MAUVAIS = { email: EMAIL, motDePasse: "mauvais-mot-de-passe-2" };
const BON = { email: EMAIL, motDePasse: MOT_DE_PASSE };
const ECHECS_AVANT_LE_CINQUIEME = 4;
/** Durée attendue du verrou (s01 AC7), écrite ici et non lue dans le code testé. */
const QUINZE_MINUTES_MS = 15 * MINUTE_MS;
const SECONDE_MS = 1000;

it("AC1 — un 5e essai interrompu ne bloque pas l'identifiant plus de 15 min après le refus suivant", async () => {
  const repository = new FauxRepositoryEquipe();
  const horloge = uneHorlogeReglable();
  repository.ajouterEntreprise(uneEntreprise());
  repository.ajouterMembre(
    unMembre({
      email: EMAIL,
      empreinteMotDePasse: await hacherMotDePasse(MOT_DE_PASSE),
    }),
  );
  const service = creerServiceEquipe({ repository, horloge });

  const echecOrdinaire = await service.seConnecter(MAUVAIS);
  for (let essai = 2; essai <= ECHECS_AVANT_LE_CINQUIEME; essai += 1) {
    await service.seConnecter(MAUVAIS);
  }
  // Le 5e essai s'interrompt après la réservation de son rang, avant tout verrou.
  repository.interrompreProchaineRecherche();
  await expect(service.seConnecter(MAUVAIS)).rejects.toThrow();

  // L'essai suivant est refusé, même avec le bon mot de passe, comme un échec ordinaire.
  expect(echecOrdinaire.ok).toBe(false);
  expect(await service.seConnecter(BON)).toEqual(echecOrdinaire);

  // Toujours refusé une seconde avant les 15 minutes qui suivent ce refus…
  horloge.avancer(QUINZE_MINUTES_MS - SECONDE_MS);
  expect(await service.seConnecter(BON)).toEqual(echecOrdinaire);
  // … et accepté une seconde après.
  horloge.avancer(2 * SECONDE_MS);
  expect((await service.seConnecter(BON)).ok).toBe(true);
  expect(repository.sessions.size).toBe(1);
});
