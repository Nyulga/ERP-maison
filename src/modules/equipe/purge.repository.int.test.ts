// Tests d'acceptation de s18 (issue #6) sur la vraie base de test, chaque test dans une
// transaction annulée : une connexion réussie, par le service sur le vrai repository, purge
// les sessions expirées de l'entreprise du membre (AC1) et les tentatives périmées (AC2).
// Seule la vraie base prouve les conditions SQL de la purge et son cloisonnement. Plus le
// test de couche de la fenêtre de `reserverEssai`, hors critère (le `CASE` SQL).

import { inArray } from "drizzle-orm";
import { afterAll, expect, it, vi } from "vitest";
import { empreinteDuJeton } from "@/core/crypto/jeton";
import { hacherMotDePasse } from "@/core/crypto/mot-de-passe";
import { creerBase } from "@/core/db/client";
import { dansUneTransactionAnnulee } from "@/core/db/test/transaction-annulee";
import { lireEnvironnement } from "@/core/env";
import { creerRepositoryEquipe } from "./equipe.repository";
import { tentativesConnexion } from "./equipe.schema";
import { creerServiceEquipe } from "./equipe.service";
import type { RepositoryEquipe } from "./equipe.types";
import {
  DEBUT,
  HEURE_MS,
  MINUTE_MS,
  uneHorlogeReglable,
  uneInstallation,
} from "./test/fabriques";

vi.mock("server-only", () => ({}));

const { db, fermer } = creerBase(lireEnvironnement().DATABASE_URL);
afterAll(fermer);

const MOT_DE_PASSE = "mot-de-passe-de-demo-1";
const EMAIL_CHEF_A = "chef-purge-a@example.com";
const SECONDE_MS = 1000;
/** Fenêtre attendue (décision du PO), écrite ici et non lue dans le code testé. */
const QUINZE_MINUTES_MS = 15 * MINUTE_MS;
/** La connexion réussie a lieu à `DEBUT` : tous les instants sont relatifs à lui. */
const IL_Y_A = (millisecondes: number) =>
  new Date(DEBUT.getTime() - millisecondes);
const DANS = (millisecondes: number) =>
  new Date(DEBUT.getTime() + millisecondes);

function installationDe(nom: string, email: string, empreinte: string) {
  const base = uneInstallation();
  return uneInstallation({
    entreprise: { nom },
    chef: { ...base.chef, email, empreinteMotDePasse: empreinte },
  });
}

it("AC1 — une connexion réussie purge les sessions expirées de l'entreprise, et elles seules", async () => {
  const empreinte = await hacherMotDePasse(MOT_DE_PASSE);
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryEquipe(tx);
    const a = await repository.installer(
      installationDe("Studio A Démo", EMAIL_CHEF_A, empreinte),
    );
    const b = await repository.installer(
      installationDe("Studio B Démo", "chef-purge-b@example.com", empreinte),
    );
    await repository.creerSession({
      empreinte: "a-expiree",
      ...a,
      expireLe: IL_Y_A(MINUTE_MS),
    });
    await repository.creerSession({
      empreinte: "a-valide",
      ...a,
      expireLe: DANS(HEURE_MS),
    });
    await repository.creerSession({
      empreinte: "b-expiree",
      ...b,
      expireLe: IL_Y_A(MINUTE_MS),
    });
    const service = creerServiceEquipe({
      repository,
      horloge: uneHorlogeReglable(DEBUT),
    });

    const connexion = await service.seConnecter({
      email: EMAIL_CHEF_A,
      motDePasse: MOT_DE_PASSE,
    });

    if (!connexion.ok) throw new Error("La connexion du chef A a échoué.");
    // La session ouverte par la connexion existe ; la session valide de A reste.
    expect(
      await repository.lireSession(empreinteDuJeton(connexion.valeur.jeton)),
    ).toMatchObject(a);
    expect(await repository.lireSession("a-valide")).toMatchObject(a);
    // La session expirée de l'entreprise du membre n'existe plus…
    expect(await repository.lireSession("a-expiree")).toBeNull();
    // … et celle d'une autre entreprise, expirée aussi, n'est pas touchée.
    expect(await repository.lireSession("b-expiree")).toMatchObject(b);
  });
});

/** Les lignes de tentatives d'AC2, une par cas. */
const TENTATIVES = {
  perimee: "tentative-perimee@example.com",
  recente: "tentative-recente@example.com",
  verrouillee: "tentative-verrouillee@example.com",
  verrouEchu: "tentative-verrou-echu@example.com",
};

/**
 * Pose les quatre lignes d'AC2 par le contrat du repository (essai à un instant passé, puis
 * verrou) : la fenêtre est celle du PO, 15 min, et la connexion aura lieu à `DEBUT`.
 */
async function poserTentativesAc2(repository: RepositoryEquipe) {
  const fenetre = QUINZE_MINUTES_MS;
  const ancien = IL_Y_A(QUINZE_MINUTES_MS + SECONDE_MS);
  // Sans verrou, dernier essai à 15 min + 1 s : périmée.
  await repository.reserverEssai(TENTATIVES.perimee, ancien, fenetre);
  // Sans verrou, dernier essai à 15 min − 1 s : récente, elle compte encore.
  await repository.reserverEssai(
    TENTATIVES.recente,
    IL_Y_A(QUINZE_MINUTES_MS - SECONDE_MS),
    fenetre,
  );
  // Dernier essai ancien, mais verrou en cours jusqu'à `DEBUT` + 1 min : jamais purgée.
  await repository.reserverEssai(TENTATIVES.verrouillee, ancien, fenetre);
  await repository.poserVerrouSiAbsent(TENTATIVES.verrouillee, DANS(MINUTE_MS));
  // Dernier essai ancien, verrou échu depuis 1 s : plus de verrou en cours, purgée.
  await repository.reserverEssai(TENTATIVES.verrouEchu, ancien, fenetre);
  await repository.poserVerrouSiAbsent(
    TENTATIVES.verrouEchu,
    IL_Y_A(SECONDE_MS),
  );
}

it("AC2 — une connexion réussie purge les tentatives périmées, jamais un verrou en cours ni un essai récent", async () => {
  const empreinte = await hacherMotDePasse(MOT_DE_PASSE);
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryEquipe(tx);
    await repository.installer(
      installationDe("Studio A Démo", EMAIL_CHEF_A, empreinte),
    );
    await poserTentativesAc2(repository);
    const service = creerServiceEquipe({
      repository,
      horloge: uneHorlogeReglable(DEBUT),
    });

    const connexion = await service.seConnecter({
      email: EMAIL_CHEF_A,
      motDePasse: MOT_DE_PASSE,
    });

    expect(connexion.ok).toBe(true);
    // Lecture directe des lignes : aucune lecture du contrat ne distingue une ligne purgée
    // d'une ligne sortie de la fenêtre (les deux repartent au rang 1).
    const restantes = await tx
      .select({ email: tentativesConnexion.email })
      .from(tentativesConnexion)
      .where(inArray(tentativesConnexion.email, Object.values(TENTATIVES)));
    expect(restantes.map(({ email }) => email).sort()).toEqual(
      [TENTATIVES.recente, TENTATIVES.verrouillee].sort(),
    );
  });
});

it("reserverEssai — un dernier essai vieux de plus de 15 min repart à 1, jamais sous un verrou en cours", async () => {
  const ANCIEN = "fenetre-ancien@example.com";
  const RECENT = "fenetre-recent@example.com";
  const VERROUILLE = "fenetre-verrouille@example.com";
  const ESPACE = "fenetre-espace@example.com";
  const fenetre = QUINZE_MINUTES_MS;
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryEquipe(tx);
    const ilYAPlusDeQuinzeMinutes = IL_Y_A(QUINZE_MINUTES_MS + SECONDE_MS);
    await repository.reserverEssai(ANCIEN, ilYAPlusDeQuinzeMinutes, fenetre);
    await repository.reserverEssai(ANCIEN, ilYAPlusDeQuinzeMinutes, fenetre);
    await repository.reserverEssai(
      RECENT,
      IL_Y_A(QUINZE_MINUTES_MS - SECONDE_MS),
      fenetre,
    );
    await repository.reserverEssai(
      VERROUILLE,
      ilYAPlusDeQuinzeMinutes,
      fenetre,
    );
    await repository.poserVerrouSiAbsent(VERROUILLE, DANS(MINUTE_MS));
    // Essais à 20 min puis 10 min : chacun écrit son instant, le second est compté.
    await repository.reserverEssai(ESPACE, IL_Y_A(20 * MINUTE_MS), fenetre);
    expect(
      (await repository.reserverEssai(ESPACE, IL_Y_A(10 * MINUTE_MS), fenetre))
        .rang,
    ).toBe(2);

    // Dernier essai sorti de la fenêtre, sans verrou : le rang repart à 1.
    expect(await repository.reserverEssai(ANCIEN, DEBUT, fenetre)).toEqual({
      rang: 1,
      verrouilleJusqua: null,
    });
    // Dernier essai dans la fenêtre : il compte encore.
    expect(await repository.reserverEssai(RECENT, DEBUT, fenetre)).toEqual({
      rang: 2,
      verrouilleJusqua: null,
    });
    // Dernier essai ancien sous un verrou en cours : ni remis à 1, ni déverrouillé.
    expect(await repository.reserverEssai(VERROUILLE, DEBUT, fenetre)).toEqual({
      rang: 2,
      verrouilleJusqua: DANS(MINUTE_MS),
    });
    // Le dernier essai est celui d'il y a 10 min, pas le premier d'il y a 20 min : il
    // compte encore, le rang passe à 3.
    expect((await repository.reserverEssai(ESPACE, DEBUT, fenetre)).rang).toBe(
      3,
    );
  });
});
