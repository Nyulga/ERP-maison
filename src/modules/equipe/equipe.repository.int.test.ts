// Tests d'acceptation du module `equipe` sur la vraie base de test (`DATABASE_URL_TEST`,
// `docker compose up -d`), chaque test dans une transaction annulée : cloisonnement de
// chaque requête (AC4), déconnexion (AC5) et installation (AC6).
import { afterAll, expect, it, vi } from "vitest";
import { hacherMotDePasse } from "@/core/crypto/mot-de-passe";
import { creerBase } from "@/core/db/client";
import { dansUneTransactionAnnulee } from "@/core/db/test/transaction-annulee";
import { lireEnvironnement } from "@/core/env";
import { creerRepositoryEquipe } from "./equipe.repository";
import { creerServiceEquipe } from "./equipe.service";
import {
  DEBUT,
  HEURE_MS,
  uneHorlogeReglable,
  uneInstallation,
  uneSaisieInstallation,
} from "./test/fabriques";

vi.mock("server-only", () => ({}));

const { db, fermer } = creerBase(lireEnvironnement().DATABASE_URL);
afterAll(fermer);

const MOT_DE_PASSE = "mot-de-passe-de-demo-1";
const EXPIRATION = new Date(DEBUT.getTime() + 8 * HEURE_MS);
const PLUS_TARD = new Date(DEBUT.getTime() + 12 * HEURE_MS);

const ENTREPRISE_A = {
  nom: "Studio A Démo",
  reglages: { tauxHoraireCentimes: 6500, tauxTvaPointsBase: 2000 },
};
const ENTREPRISE_B = {
  nom: "Studio B Démo",
  reglages: { tauxHoraireCentimes: 7000, tauxTvaPointsBase: 550 },
};

function installationDe(entreprise: typeof ENTREPRISE_A, email: string) {
  const base = uneInstallation();
  return uneInstallation({
    entreprise: { nom: entreprise.nom },
    reglages: entreprise.reglages,
    chef: { ...base.chef, email },
  });
}

it("AC4 — chaque requête d'un membre ignore les données d'une autre entreprise", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryEquipe(tx);
    const a = await repository.installer(
      installationDe(ENTREPRISE_A, "chef-a@example.com"),
    );
    const b = await repository.installer(
      installationDe(ENTREPRISE_B, "chef-b@example.com"),
    );
    await repository.creerSession({
      empreinte: "empreinte-session-a",
      ...a,
      expireLe: EXPIRATION,
    });
    await repository.creerSession({
      empreinte: "empreinte-session-b",
      ...b,
      expireLe: EXPIRATION,
    });

    // lireEntreprise : seule l'entreprise demandée, jamais l'autre.
    expect(await repository.lireEntreprise(a.entrepriseId)).toEqual(
      ENTREPRISE_A,
    );
    expect(await repository.lireEntreprise(b.entrepriseId)).toEqual(
      ENTREPRISE_B,
    );
    // lireSession : la session porte son membre et son entreprise, pas ceux d'une autre.
    expect(await repository.lireSession("empreinte-session-a")).toMatchObject(
      a,
    );
    expect(await repository.lireSession("empreinte-session-b")).toMatchObject(
      b,
    );
    // prolongerSession : n'écrit que la session visée.
    await repository.prolongerSession("empreinte-session-a", PLUS_TARD);
    expect(await repository.lireSession("empreinte-session-b")).toMatchObject({
      expireLe: EXPIRATION,
    });
    // supprimerSession : ne supprime que la session visée.
    await repository.supprimerSession("empreinte-session-a");
    expect(await repository.lireSession("empreinte-session-a")).toBeNull();
    expect(await repository.lireSession("empreinte-session-b")).not.toBeNull();
  });
});

it("AC5 — après la déconnexion, l'ancienne session est refusée", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryEquipe(tx);
    const email = "deconnexion@example.com";
    const installation = installationDe(ENTREPRISE_A, email);
    installation.chef.empreinteMotDePasse =
      await hacherMotDePasse(MOT_DE_PASSE);
    await repository.installer(installation);
    const service = creerServiceEquipe({
      repository,
      horloge: uneHorlogeReglable(),
    });

    const connexion = await service.seConnecter({
      email,
      motDePasse: MOT_DE_PASSE,
    });
    const jeton = connexion.ok ? connexion.valeur.jeton : "";

    expect(await service.lireSession(jeton)).not.toBeNull();
    await service.seDeconnecter(jeton);
    expect(await service.lireSession(jeton)).toBeNull();
  });
});

it("AC6 — l'installation crée l'entreprise, le chef et les réglages par défaut (6500 c, 2000 pb), et refuse une seconde fois", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const service = creerServiceEquipe({
      repository: creerRepositoryEquipe(tx),
      horloge: uneHorlogeReglable(),
    });
    const saisie = uneSaisieInstallation();

    const premiere = await service.installer(saisie);
    const connexion = await service.seConnecter({
      email: saisie.email,
      motDePasse: saisie.motDePasse,
    });
    const contexte = connexion.ok
      ? await service.lireSession(connexion.valeur.jeton)
      : null;
    const accueil = contexte ? await service.lireAccueil(contexte) : null;
    const seconde = await service.installer(
      uneSaisieInstallation({
        nomEntreprise: "Autre Studio Démo",
        email: "autre-chef@example.com",
      }),
    );

    expect(premiere.ok).toBe(true);
    expect(accueil).toEqual({
      membre: { nom: saisie.nomChef, role: "chef_entreprise" },
      entreprise: { nom: saisie.nomEntreprise },
      reglages: { tauxHoraireCentimes: 6500, tauxTvaPointsBase: 2000 },
    });
    expect(seconde.ok).toBe(false);
  });
});
