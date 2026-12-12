// Remplissage de la base de démonstration `erp_demo`, lancé par
// `scripts/reinitialiser-base-demo.ts` sous la condition `react-server` : les modules
// commencent par `import "server-only"`. Une entreprise fictive, son chef et ses clients
// (`donnees-demo-clients.ts`), écrits **uniquement par la couche données** (`installer` et
// `creer` des repositories), en une seule transaction : rien de partiel. Puis relit toutes
// les pages de la liste par le même repository, et affiche le compte et une empreinte des
// noms : deux remplissages de suite doivent afficher la même chose.
import { createHash } from "node:crypto";
import { hacherMotDePasse } from "@/core/crypto/mot-de-passe";
import { type Base, creerBase } from "@/core/db/client";
import { creerRepositoryClients } from "@/modules/clients-chantiers";
import { creerRepositoryEquipe } from "@/modules/equipe";
import { BASE_DEMO, lireUrlBaseLocale } from "../base-locale";
import { CLIENTS_DEMO } from "./donnees-demo-clients";

/** Compte fictif de la démo, recopié dans `.claude/rules/tests/donnees-de-test.md`. */
const ENTREPRISE_DEMO = "Studio Démo Lumière";
const CHEF_DEMO = {
  nom: "Camille Démo",
  email: "chef-demo@example.com",
  motDePasse: "mot-de-passe-demo",
};

/** Réglages par défaut de l'installation : 65,00 € HT de l'heure, TVA 20 % (ADR 018). */
const REGLAGES_DEMO = { tauxHoraireCentimes: 6500, tauxTvaPointsBase: 2000 };

type Executeur = Parameters<typeof creerRepositoryEquipe>[0];

/** L'entreprise, ses réglages et son chef (mot de passe haché), puis tous ses clients. */
async function remplir(tx: Executeur): Promise<void> {
  const installation = await creerRepositoryEquipe(tx).installer({
    entreprise: { nom: ENTREPRISE_DEMO },
    reglages: { ...REGLAGES_DEMO },
    chef: {
      nom: CHEF_DEMO.nom,
      email: CHEF_DEMO.email,
      role: "chef_entreprise",
      empreinteMotDePasse: await hacherMotDePasse(CHEF_DEMO.motDePasse),
    },
  });
  const repository = creerRepositoryClients(tx);
  for (const fiche of CLIENTS_DEMO) {
    const resultat = await repository.creer(installation.entrepriseId, fiche);
    if (!resultat.ok)
      throw new Error(`${fiche.nom} refusé : ${resultat.refus}.`);
  }
}

/** Les noms de toutes les pages de la liste du chef, dans l'ordre de l'écran. */
async function relireLesNoms(
  db: Base,
): Promise<{ noms: string[]; pages: number }> {
  const membre = await creerRepositoryEquipe(db).trouverMembreParEmail(
    CHEF_DEMO.email,
  );
  if (!membre) throw new Error(`Chef absent après le remplissage.`);
  const repository = creerRepositoryClients(db);
  const noms: string[] = [];
  let page = 0;
  let suivante = true;
  while (suivante) {
    page += 1;
    const lue = await repository.lister(membre.entrepriseId, { q: "", page });
    noms.push(...lue.clients.map((client) => client.nom));
    suivante = lue.suivante;
  }
  return { noms, pages: page };
}

async function remplirLaDemo(): Promise<void> {
  const url = lireUrlBaseLocale(process.env.DATABASE_URL_DEMO ?? "", BASE_DEMO);
  const { db, fermer } = creerBase(url.href);
  try {
    await db.transaction(remplir);
    const { noms, pages } = await relireLesNoms(db);
    const empreinte = createHash("sha256")
      .update(noms.join("\n"))
      .digest("hex");
    console.info(`${ENTREPRISE_DEMO} · ${CHEF_DEMO.email}`);
    console.info(
      `${noms.length} clients sur ${pages} pages · empreinte des noms ${empreinte.slice(0, 12)}`,
    );
  } finally {
    await fermer();
  }
}

remplirLaDemo().catch((erreur: unknown) => {
  console.error(erreur instanceof Error ? erreur.message : erreur);
  process.exitCode = 1;
});
