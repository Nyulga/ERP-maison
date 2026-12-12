// Seed de la base d'intégration `erp_test` (ADR 023), lancé par
// `scripts/reinitialiser-base-test.ts` sous la condition `react-server` : les modules
// commencent par `import "server-only"`. Deux entreprises fictives, leur chef et trois
// clients chacune, écrits **uniquement par la couche données** (`installer` et `creer` des
// repositories), en une seule transaction : rien de partiel. Données fixes, sans aléatoire ;
// aucun de ces e-mails n'apparaît dans un test, l'e-mail d'un membre étant unique sur
// l'instance. Puis relit ce qui est écrit, par les mêmes repositories, et l'affiche.
import { hacherMotDePasse } from "@/core/crypto/mot-de-passe";
import { type Base, creerBase } from "@/core/db/client";
import { creerRepositoryClients } from "@/modules/clients-chantiers";
import { creerRepositoryEquipe } from "@/modules/equipe";
import { BASE_TEST, lireUrlBaseLocale } from "../base-locale";

/** Réglages par défaut de l'installation : 65,00 € HT de l'heure, TVA 20 % (ADR 018). */
const REGLAGES = { tauxHoraireCentimes: 6500, tauxTvaPointsBase: 2000 };

type ClientDuSeed = { nom: string; email: string; ville: string };
type EntrepriseDuSeed = {
  nom: string;
  chef: { nom: string; email: string; motDePasse: string };
  clients: ClientDuSeed[];
};

/** Comptes fictifs du seed, recopiés dans `.claude/rules/tests/donnees-de-test.md`. */
const ENTREPRISES: EntrepriseDuSeed[] = [
  {
    nom: "Studio A Démo",
    chef: {
      nom: "Alix Démo",
      email: "demo-chef-a@example.com",
      motDePasse: "mot-de-passe-demo-a",
    },
    clients: [
      {
        nom: "Agence Aurore Démo",
        email: "demo-client-a1@example.com",
        ville: "Lyon",
      },
      {
        nom: "Bâtiment Azur Démo",
        email: "demo-client-a2@example.com",
        ville: "Villeurbanne",
      },
      {
        nom: "Cabinet Ambre Démo",
        email: "demo-client-a3@example.com",
        ville: "Bron",
      },
    ],
  },
  {
    nom: "Studio B Démo",
    chef: {
      nom: "Basile Démo",
      email: "demo-chef-b@example.com",
      motDePasse: "mot-de-passe-demo-b",
    },
    clients: [
      {
        nom: "Atelier Boréal Démo",
        email: "demo-client-b1@example.com",
        ville: "Grenoble",
      },
      {
        nom: "Bureau Bleuet Démo",
        email: "demo-client-b2@example.com",
        ville: "Échirolles",
      },
      {
        nom: "Collège Bruyère Démo",
        email: "demo-client-b3@example.com",
        ville: "Meylan",
      },
    ],
  },
];

/** L'entreprise, ses réglages, son chef (mot de passe haché), puis ses clients. */
async function seederEntreprise(
  db: Parameters<typeof creerRepositoryEquipe>[0],
  entreprise: EntrepriseDuSeed,
): Promise<void> {
  const { chef } = entreprise;
  const { entrepriseId } = await creerRepositoryEquipe(db).installer({
    entreprise: { nom: entreprise.nom },
    reglages: { ...REGLAGES },
    chef: {
      nom: chef.nom,
      email: chef.email,
      role: "chef_entreprise",
      empreinteMotDePasse: await hacherMotDePasse(chef.motDePasse),
    },
  });
  const clients = creerRepositoryClients(db);
  for (const client of entreprise.clients) {
    const ecriture = await clients.creer(entrepriseId, {
      ...client,
      telephone: null,
      rue: null,
      codePostal: null,
    });
    if (!ecriture.ok) throw new Error(`Client refusé : ${ecriture.refus}.`);
  }
}

/** Relit chaque entreprise par son chef, puis sa première page de clients. */
async function relire(db: Base): Promise<string[]> {
  const equipe = creerRepositoryEquipe(db);
  const clients = creerRepositoryClients(db);
  const lignes: string[] = [];
  for (const { chef } of ENTREPRISES) {
    const membre = await equipe.trouverMembreParEmail(chef.email);
    if (!membre) throw new Error(`Chef absent après le seed : ${chef.email}.`);
    const entreprise = await equipe.lireEntreprise(membre.entrepriseId);
    const page = await clients.lister(membre.entrepriseId, { q: "", page: 1 });
    const noms = page.clients.map((client) => client.nom).join(", ");
    lignes.push(`${entreprise?.nom} · ${chef.email} · ${noms}`);
  }
  return lignes;
}

async function seeder(): Promise<void> {
  const url = lireUrlBaseLocale(process.env.DATABASE_URL_TEST ?? "", BASE_TEST);
  const { db, fermer } = creerBase(url.href);
  try {
    await db.transaction(async (tx) => {
      for (const entreprise of ENTREPRISES)
        await seederEntreprise(tx, entreprise);
    });
    for (const ligne of await relire(db)) console.info(ligne);
  } finally {
    await fermer();
  }
}

seeder().catch((erreur: unknown) => {
  console.error(erreur instanceof Error ? erreur.message : erreur);
  process.exitCode = 1;
});
