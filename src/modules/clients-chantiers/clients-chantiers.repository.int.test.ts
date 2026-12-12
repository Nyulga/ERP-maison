// Tests du repository `clients-chantiers` sur la vraie base de test (`DATABASE_URL_TEST`,
// `docker compose up -d`), chaque test dans une transaction annulée, avec deux entreprises
// installées par le repository `equipe` : modification sans doublon et cloisonnée (AC3),
// recherche sans casse ni accents, cloisonnée (AC4) ; puis deux tests de couche décidés
// par le PO : e-mail unique par entreprise, liste paginée par 50 et triée par nom.
import { afterAll, expect, it, vi } from "vitest";
import { creerBase, type Transaction } from "@/core/db/client";
import { dansUneTransactionAnnulee } from "@/core/db/test/transaction-annulee";
import { lireEnvironnement } from "@/core/env";
import { creerRepositoryEquipe } from "@/modules/equipe";
import { creerRepositoryClients } from "./clients-chantiers.repository";
import { creerServiceClients } from "./clients-chantiers.service";
import type { PageDeClients } from "./clients-chantiers.types";
import { unClient, unContexte, uneSaisieClient } from "./test/fabriques";

vi.mock("server-only", () => ({}));

const { db, fermer } = creerBase(lireEnvironnement().DATABASE_URL);
afterAll(fermer);

const TOUS = { q: "", page: 1 };

/** Installe une entreprise fictive et renvoie son identifiant. */
async function installerEntreprise(tx: Transaction, nom: string) {
  const { entrepriseId } = await creerRepositoryEquipe(tx).installer({
    entreprise: { nom },
    reglages: { tauxHoraireCentimes: 6500, tauxTvaPointsBase: 2000 },
    chef: {
      nom: `Chef ${nom}`,
      email: `chef-${nom.toLowerCase().replace(/\W+/g, "-")}@example.com`,
      role: "chef_entreprise",
      empreinteMotDePasse: "empreinte-fictive",
    },
  });
  return entrepriseId;
}

const noms = (page: PageDeClients) => page.clients.map(({ nom }) => nom);

it("AC3 — modifier met à jour la fiche sans doublon, jamais celle d'une autre entreprise", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryClients(tx);
    const a = await installerEntreprise(tx, "Studio A Démo");
    const b = await installerEntreprise(tx, "Studio B Démo");
    const cree = await repository.creer(a, unClient({ nom: "Atelier Démo" }));
    const id = cree.ok ? cree.client.id : "";
    // E-mails tous distincts : aucun refus pour doublon ne peut masquer la clause
    // d'entreprise testée plus bas.
    await repository.creer(
      b,
      unClient({ nom: "Témoin B Démo", email: "temoin-b@example.com" }),
    );

    const modification = await repository.modifier(
      a,
      id,
      unClient({ nom: "Atelier Rénové Démo", ville: "Villeurbanne" }),
    );

    expect(modification.ok).toBe(true);
    // Une seule fiche, la même, mise à jour : aucune seconde ligne.
    expect((await repository.lister(a, TOUS)).clients).toEqual([
      expect.objectContaining({
        id,
        nom: "Atelier Rénové Démo",
        ville: "Villeurbanne",
      }),
    ]);
    // Le nom de recherche suit le nouveau nom.
    expect(noms(await repository.lister(a, { q: "renove", page: 1 }))).toEqual([
      "Atelier Rénové Démo",
    ]);

    // Une autre entreprise ne modifie ni ne lit la fiche de A par son identifiant.
    const intrusion = await repository.modifier(
      b,
      id,
      unClient({ nom: "Intrusion Démo", email: "intrusion@example.com" }),
    );
    expect(intrusion.ok).toBe(false);
    expect(await repository.lire(a, id)).toMatchObject({
      nom: "Atelier Rénové Démo",
    });
    expect(await repository.lire(b, id)).toBeNull();
    expect(noms(await repository.lister(b, TOUS))).toEqual(["Témoin B Démo"]);
  });
});

it("AC4 — la recherche par nom ignore casse et accents et ne voit que mon entreprise", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryClients(tx);
    const a = await installerEntreprise(tx, "Studio A Démo");
    const b = await installerEntreprise(tx, "Studio B Démo");
    const clientsDeA = [
      ["Paul Benoit Démo", "paul@example.com"],
      ["Claire Petit Démo", "claire@example.com"],
      ["Benoît Martin Démo", "benoit@example.com"],
    ];
    for (const [nom, email] of clientsDeA) {
      await repository.creer(a, unClient({ nom, email }));
    }
    await repository.creer(b, unClient({ nom: "Benoît Leroy Démo" }));

    const attendus = ["Benoît Martin Démo", "Paul Benoit Démo"];
    expect(noms(await repository.lister(a, { q: "benoit", page: 1 }))).toEqual(
      attendus,
    );
    expect(noms(await repository.lister(a, { q: "BENOÎT", page: 1 }))).toEqual(
      attendus,
    );
    // `%` et `_` sont cherchés tels quels, jamais lus comme des jokers.
    expect(noms(await repository.lister(a, { q: "%", page: 1 }))).toEqual([]);
    expect(noms(await repository.lister(a, { q: "_", page: 1 }))).toEqual([]);
    // Témoin : B trouve bien son propre client par la même recherche.
    expect(noms(await repository.lister(b, { q: "benoit", page: 1 }))).toEqual([
      "Benoît Leroy Démo",
    ]);
  });
});

it("e-mail en double refusé dans la même entreprise, permis dans une autre", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryClients(tx);
    const service = creerServiceClients({ repository });
    const a = await installerEntreprise(tx, "Studio A Démo");
    const b = await installerEntreprise(tx, "Studio B Démo");
    const saisie = uneSaisieClient({ email: "contact@example.com" });

    const premier = await service.creerClient(unContexte(a), saisie);
    const autreEntreprise = await service.creerClient(unContexte(b), saisie);
    const doublon = await service.creerClient(
      unContexte(a),
      uneSaisieClient({ nom: "Autre Démo", email: "Contact@Example.com" }),
    );

    expect(premier.ok).toBe(true);
    expect(autreEntreprise.ok).toBe(true);
    expect(doublon).toMatchObject({
      ok: false,
      erreur: { champs: { email: "Un client utilise déjà cet e-mail." } },
    });
    expect((await repository.lister(a, TOUS)).clients).toHaveLength(1);
    expect((await repository.lister(b, TOUS)).clients).toHaveLength(1);
  });
});

it("la liste est paginée par 50, triée par nom", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryClients(tx);
    const a = await installerEntreprise(tx, "Studio A Démo");
    const numeros = Array.from({ length: 51 }, (_, i) =>
      String(51 - i).padStart(2, "0"),
    );
    // Créés du dernier au premier : l'ordre de la liste vient du tri, pas de l'insertion.
    for (const numero of numeros) {
      await repository.creer(
        a,
        unClient({
          nom: `Client ${numero} Démo`,
          email: `client-${numero}@example.com`,
        }),
      );
    }
    const attendus = [...numeros].reverse().map((n) => `Client ${n} Démo`);

    const premiere = await repository.lister(a, { q: "", page: 1 });
    const seconde = await repository.lister(a, { q: "", page: 2 });

    expect(noms(premiere)).toEqual(attendus.slice(0, 50));
    expect(premiere).toMatchObject({ page: 1, suivante: true });
    expect(noms(seconde)).toEqual(["Client 51 Démo"]);
    expect(seconde).toMatchObject({ page: 2, suivante: false });
  });
});

it("S2 — une saisie piégée (', --, ;, %, _) est stockée telle quelle, relue à l'identique et cherchée sans erreur SQL", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryClients(tx);
    const a = await installerEntreprise(tx, "Studio A Démo");
    // Une saisie que le formulaire laisse passer (Zod n'interdit aucun de ces caractères).
    const piege = unClient({
      nom: "L'Atelier -- 100% son_lumière; Démo",
      email: "o'brien@example.com",
      rue: "12 rue de l'Église; bât. B -- 2e",
      ville: "Saint-Jean-d'Angély",
    });
    await repository.creer(a, unClient({ nom: "Témoin Démo" }));

    const cree = await repository.creer(a, piege);
    const id = cree.ok ? cree.client.id : "";

    expect(cree.ok).toBe(true);
    expect(await repository.lire(a, id)).toEqual({ id, ...piege });
    // Chaque caractère piégé se cherche comme du texte : seule la fiche piégée répond.
    for (const q of ["'", "--", ";", "100%", "son_l", "l'atelier -- 100"]) {
      expect(noms(await repository.lister(a, { q, page: 1 }))).toEqual([
        piege.nom,
      ]);
    }
    // Une injection classique n'est qu'une recherche sans résultat ; la table est intacte.
    expect(
      noms(
        await repository.lister(a, { q: "'; DROP TABLE clients; --", page: 1 }),
      ),
    ).toEqual([]);
    expect((await repository.lister(a, TOUS)).clients).toHaveLength(2);
  });
});

it("AC1 — le total compte les clients de mon entreprise qui correspondent à la recherche, jamais ceux d'une autre", async () => {
  await dansUneTransactionAnnulee(db, async (tx) => {
    const repository = creerRepositoryClients(tx);
    const a = await installerEntreprise(tx, "Studio A Démo");
    const b = await installerEntreprise(tx, "Studio B Démo");
    // E-mails tous distincts : aucun refus pour doublon ne peut fausser un compte.
    const clientsDeA = [
      ["Dupont Démo", "dupont-a@example.com"],
      ["Dupond Démo", "dupond-a@example.com"],
      ["Agence Dupontel Démo", "dupontel-a@example.com"],
      ["Martin Démo", "martin-a@example.com"],
    ];
    for (const [nom, email] of clientsDeA) {
      await repository.creer(a, unClient({ nom, email }));
    }
    // B a plus de clients que A, et l'un d'eux répond à la même recherche.
    const clientsDeB = [
      ["Dupont Témoin B Démo", "dupont-b@example.com"],
      ["Leroy Démo", "leroy-b@example.com"],
      ["Petit Démo", "petit-b@example.com"],
      ["Moreau Démo", "moreau-b@example.com"],
      ["Garnier Démo", "garnier-b@example.com"],
    ];
    for (const [nom, email] of clientsDeB) {
      await repository.creer(b, unClient({ nom, email }));
    }

    // Page 2 d'une recherche à 3 résultats : aucune ligne, le total reste celui de la recherche.
    const recherche = await repository.lister(a, { q: "DUPON", page: 2 });
    expect(recherche.clients).toEqual([]);
    expect(recherche.total).toBe(3);
    // Sans recherche : les 4 clients de A, aucun de B.
    expect((await repository.lister(a, TOUS)).total).toBe(4);
    // Témoin : B compte bien les siens par la même requête.
    expect((await repository.lister(b, { q: "dupon", page: 1 })).total).toBe(1);
    expect((await repository.lister(b, TOUS)).total).toBe(5);
  });
});
