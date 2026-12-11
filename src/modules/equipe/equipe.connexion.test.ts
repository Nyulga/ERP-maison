// Test du service `equipe` pour le constat F1 de la revue (hors critères d'acceptation) :
// une rafale d'essais simultanés ne dépasse pas le plafond de 5 essais d'AC7. Faux
// repository en mémoire et horloge fixe, comme les tests d'acceptation du service.
import { beforeAll, expect, it, vi } from "vitest";
import { hacherMotDePasse } from "@/core/crypto/mot-de-passe";
import { creerServiceEquipe } from "./equipe.service";
import { uneEntreprise, uneHorlogeReglable, unMembre } from "./test/fabriques";
import { FauxRepositoryEquipe } from "./test/faux-repository";

vi.mock("server-only", () => ({}));

const EMAIL = "camille@example.com";
const MOT_DE_PASSE = "mot-de-passe-de-demo-1";
const MAUVAIS_MOT_DE_PASSE = "mauvais-mot-de-passe-1";
const ESSAIS_FAUX = 10;

let empreinte = "";

beforeAll(async () => {
  empreinte = await hacherMotDePasse(MOT_DE_PASSE);
});

it("F1 — dans une rafale de 10 essais faux, le bon mot de passe envoyé ensuite est refusé comme un échec ordinaire, sans session", async () => {
  const repository = new FauxRepositoryEquipe();
  repository.ajouterEntreprise(uneEntreprise());
  repository.ajouterMembre(
    unMembre({ email: EMAIL, empreinteMotDePasse: empreinte }),
  );
  const service = creerServiceEquipe({
    repository,
    horloge: uneHorlogeReglable(),
  });

  // Tous les essais partent avant qu'aucun ne soit tranché : c'est la rafale de F1.
  const essais = Array.from({ length: ESSAIS_FAUX }, () =>
    service.seConnecter({ email: EMAIL, motDePasse: MAUVAIS_MOT_DE_PASSE }),
  );
  essais.push(service.seConnecter({ email: EMAIL, motDePasse: MOT_DE_PASSE }));
  const resultats = await Promise.all(essais);

  const echecOrdinaire = resultats[0];
  expect(echecOrdinaire.ok).toBe(false);
  expect(resultats[ESSAIS_FAUX]).toEqual(echecOrdinaire);
  expect(repository.sessions.size).toBe(0);
});
