// Tests d'acceptation du service `equipe` sur un faux repository en mémoire et une
// horloge fixe : refus de connexion indistinct (AC2) et verrouillage après 5 échecs (AC7).
import { beforeAll, expect, it, vi } from "vitest";
import { hacherMotDePasse } from "@/core/crypto/mot-de-passe";
import { creerServiceEquipe, type ServiceEquipe } from "./equipe.service";
import {
  MINUTE_MS,
  uneEntreprise,
  uneHorlogeReglable,
  unMembre,
} from "./test/fabriques";
import { FauxRepositoryEquipe } from "./test/faux-repository";

vi.mock("server-only", () => ({}));

const MOT_DE_PASSE = "mot-de-passe-de-demo-1";
const MAUVAIS_MOT_DE_PASSE = "mauvais-mot-de-passe-1";
const EMAIL = "camille@example.com";
/** Même identifiant, autre casse : l'e-mail est normalisé en minuscules (décision du PO). */
const EMAIL_EN_MAJUSCULES = "Camille@Example.com";
const DUREE_VERROU_MS = 15 * MINUTE_MS;

let empreinte = "";

beforeAll(async () => {
  empreinte = await hacherMotDePasse(MOT_DE_PASSE);
});

function preparer() {
  const repository = new FauxRepositoryEquipe();
  const horloge = uneHorlogeReglable();
  repository.ajouterEntreprise(uneEntreprise());
  repository.ajouterMembre(
    unMembre({ email: EMAIL, empreinteMotDePasse: empreinte }),
  );
  const service = creerServiceEquipe({ repository, horloge });
  return { repository, horloge, service };
}

const connecter = (service: ServiceEquipe, email: string) =>
  service.seConnecter({ email, motDePasse: MOT_DE_PASSE });

/** Enchaîne `fois` échecs sur `email` et renvoie le premier, un échec ordinaire. */
async function echouer(service: ServiceEquipe, email: string, fois: number) {
  const premier = await service.seConnecter({
    email,
    motDePasse: MAUVAIS_MOT_DE_PASSE,
  });
  for (let essai = 1; essai < fois; essai += 1) {
    await service.seConnecter({ email, motDePasse: MAUVAIS_MOT_DE_PASSE });
  }
  return premier;
}

it("AC2 — un mauvais mot de passe et un e-mail inconnu donnent le même refus, sans session", async () => {
  const { repository, service } = preparer();

  const mauvais = await service.seConnecter({
    email: EMAIL,
    motDePasse: MAUVAIS_MOT_DE_PASSE,
  });
  const inconnu = await service.seConnecter({
    email: "inconnu@example.com",
    motDePasse: MAUVAIS_MOT_DE_PASSE,
  });

  expect(mauvais).toMatchObject({
    ok: false,
    erreur: { message: expect.stringMatching(/\S/) },
  });
  expect(inconnu).toEqual(mauvais);
  expect(repository.sessions.size).toBe(0);
  // Témoin : le bon mot de passe ouvre bien une session, au même endroit.
  expect((await connecter(service, EMAIL)).ok).toBe(true);
  expect(repository.sessions.size).toBe(1);
});

it("AC7 — 5 échecs verrouillent l'identifiant 15 min, même message, existant ou non", async () => {
  const { repository, horloge, service } = preparer();
  const inconnu = "nouveau@example.com";
  const temoin = "temoin@example.com";

  // Le 5e échec de EMAIL est saisi dans une autre casse : il compte pour le même identifiant.
  const echecOrdinaire = await echouer(service, EMAIL, 4);
  await echouer(service, EMAIL_EN_MAJUSCULES, 1);
  await echouer(service, inconnu, 5);
  await echouer(service, temoin, 4);
  // Les deux comptes apparaissent après leurs échecs : ceux de `inconnu` ont été
  // comptés alors qu'il n'existait pas encore.
  repository.ajouterMembre(
    unMembre({
      id: "membre-b",
      email: inconnu,
      empreinteMotDePasse: empreinte,
    }),
  );
  repository.ajouterMembre(
    unMembre({
      id: "membre-c",
      email: temoin,
      empreinteMotDePasse: empreinte,
    }),
  );

  expect(echecOrdinaire.ok).toBe(false);
  expect(await connecter(service, EMAIL)).toEqual(echecOrdinaire);
  expect(await connecter(service, inconnu)).toEqual(echecOrdinaire);
  expect((await connecter(service, temoin)).ok).toBe(true);

  // Toujours verrouillés une seconde avant les 15 minutes…
  horloge.avancer(DUREE_VERROU_MS - 1000);
  expect(await connecter(service, EMAIL)).toEqual(echecOrdinaire);
  expect(await connecter(service, inconnu)).toEqual(echecOrdinaire);
  // … et libérés une seconde après.
  horloge.avancer(2000);
  expect((await connecter(service, EMAIL)).ok).toBe(true);
  expect((await connecter(service, inconnu)).ok).toBe(true);
});
