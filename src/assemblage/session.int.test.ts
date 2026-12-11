// Test d'acceptation de la vérification de session côté serveur (AC3), sur la vraie base
// de test, dans une transaction annulée. Le cookie est simulé (`next/headers`) ; la
// session est relue en base par le vrai service et le vrai repository.
import { afterAll, expect, it, vi } from "vitest";
import { hacherMotDePasse } from "@/core/crypto/mot-de-passe";
import { creerBase } from "@/core/db/client";
import { dansUneTransactionAnnulee } from "@/core/db/test/transaction-annulee";
import { lireEnvironnement } from "@/core/env";
import { creerRepositoryEquipe, creerServiceEquipe } from "@/modules/equipe";
import {
  HEURE_MS,
  uneHorlogeReglable,
  uneInstallation,
} from "@/modules/equipe/test/fabriques";
import { creerExigerSession, NOM_COOKIE_SESSION } from "./session";

vi.mock("server-only", () => ({}));

const cookiesDuNavigateur = vi.hoisted(() => new Map<string, string>());

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (nom: string) => {
      const value = cookiesDuNavigateur.get(nom);
      return value === undefined ? undefined : { name: nom, value };
    },
  }),
}));

const { db, fermer } = creerBase(lireEnvironnement().DATABASE_URL);
afterAll(fermer);

const MOT_DE_PASSE = "mot-de-passe-de-demo-1";
const EMAIL = "session@example.com";
const DUREE_SESSION_MS = 8 * HEURE_MS;
const REDIRECTION_VERS_CONNEXION = {
  digest: expect.stringMatching(/^NEXT_REDIRECT;[a-z]+;\/connexion;/),
};

it("AC3 — sans session valide (absente, inconnue, expirée), la lecture d'une donnée d'entreprise est refusée côté serveur", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryEquipe(tx);
    const horloge = uneHorlogeReglable();
    const service = creerServiceEquipe({ repository, horloge });
    const exigerSession = creerExigerSession((jeton) =>
      service.lireSession(jeton),
    );
    const installation = uneInstallation();
    installation.chef.email = EMAIL;
    installation.chef.empreinteMotDePasse =
      await hacherMotDePasse(MOT_DE_PASSE);
    const { entrepriseId } = await repository.installer(installation);
    const connexion = await service.seConnecter({
      email: EMAIL,
      motDePasse: MOT_DE_PASSE,
    });
    const jeton = connexion.ok ? connexion.valeur.jeton : "";

    cookiesDuNavigateur.clear();
    await expect(exigerSession()).rejects.toMatchObject(
      REDIRECTION_VERS_CONNEXION,
    );
    cookiesDuNavigateur.set(NOM_COOKIE_SESSION, "jeton-inconnu");
    await expect(exigerSession()).rejects.toMatchObject(
      REDIRECTION_VERS_CONNEXION,
    );
    // Témoin : la session valide donne le contexte de son entreprise.
    cookiesDuNavigateur.set(NOM_COOKIE_SESSION, jeton);
    await expect(exigerSession()).resolves.toMatchObject({ entrepriseId });
    horloge.avancer(DUREE_SESSION_MS + 1000);
    await expect(exigerSession()).rejects.toMatchObject(
      REDIRECTION_VERS_CONNEXION,
    );
  });
});
