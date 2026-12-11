// Test d'acceptation de s18 (issue #6) sur le service `equipe`, faux repository en mémoire
// et horloge fixe : les échecs de connexion ne comptent que sur une fenêtre de 15 minutes
// (décision du PO du 2026-12-11). Des échecs trop espacés ne verrouillent plus l'identifiant.
import { beforeAll, expect, it, vi } from "vitest";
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

const EMAIL = "alix@example.com";
const MOT_DE_PASSE = "mot-de-passe-de-demo-3";
const MAUVAIS = { email: EMAIL, motDePasse: "mauvais-mot-de-passe-3" };
const BON = { email: EMAIL, motDePasse: MOT_DE_PASSE };
const ECHECS_AVANT_LA_PAUSE = 4;
/** Fenêtre attendue (décision du PO), écrite ici et non lue dans le code testé. */
const QUINZE_MINUTES_MS = 15 * MINUTE_MS;
const SECONDE_MS = 1000;

let empreinte = "";

beforeAll(async () => {
  empreinte = await hacherMotDePasse(MOT_DE_PASSE);
});

/**
 * 4 échecs au même instant, une pause de `pauseMs`, un 5e échec, puis le bon mot de passe
 * au même instant que ce 5e échec : renvoie le résultat de cette dernière connexion.
 */
async function quatreEchecsUnePausePuisLeBon(pauseMs: number) {
  const repository = new FauxRepositoryEquipe();
  const horloge = uneHorlogeReglable();
  repository.ajouterEntreprise(uneEntreprise());
  repository.ajouterMembre(
    unMembre({ email: EMAIL, empreinteMotDePasse: empreinte }),
  );
  const service = creerServiceEquipe({ repository, horloge });

  for (let essai = 1; essai <= ECHECS_AVANT_LA_PAUSE; essai += 1) {
    await service.seConnecter(MAUVAIS);
  }
  horloge.avancer(pauseMs);
  await service.seConnecter(MAUVAIS);
  return service.seConnecter(BON);
}

it("AC3 — des échecs séparés de plus de 15 min ne s'additionnent pas", async () => {
  // Témoin : une pause de 15 min − 1 s laisse les 5 échecs s'additionner, le verrou tombe.
  const dansLaFenetre = await quatreEchecsUnePausePuisLeBon(
    QUINZE_MINUTES_MS - SECONDE_MS,
  );
  expect(dansLaFenetre.ok).toBe(false);

  // Une pause de 15 min + 1 s : les 4 premiers échecs ne comptent plus, le bon mot de
  // passe est accepté.
  const horsDeLaFenetre = await quatreEchecsUnePausePuisLeBon(
    QUINZE_MINUTES_MS + SECONDE_MS,
  );
  expect(horsDeLaFenetre.ok).toBe(true);
});
