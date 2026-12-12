// Recherche des tests instables (`Test flaky`, chore pistes-tests) :
// `pnpm exec tsx scripts/chercher-tests-instables.ts`. Un test instable passe ou casse
// sans que le code change ; le seul moyen de le voir est de rejouer. S'arrête au premier
// rouge et dit lequel, code 1 :
// 1. Vitest, unitaire et intégration : chaque test 5 fois (`--repeats 4`).
// 2. E2E : 3 passages complets de la suite, chacun précédé d'une remise à zéro de
//    `erp_e2e` (`Sandbox reset`). Pas de `--repeat-each` sur une même base : un spec qui
//    crée un client le recréerait, et le refus du doublon passerait pour une instabilité.
// Garde : `erp_e2e` d'un serveur local seulement (`DATABASE_URL_E2E`, sinon `DATABASE_URL`,
// `scripts/base-locale.ts`), et le port libre : un ancien serveur resté sur le port
// serait réutilisé par Playwright et servirait un autre code.
import { spawnSync } from "node:child_process";
import { connect } from "node:net";
import { env as variablesDuProcessus } from "node:process";
import { lireVariableLocale, reinitialiserBaseLocale } from "./base-locale";
import { BASE_E2E, lireUrlBaseE2e } from "./e2e/url-base-e2e";

/** `--repeats 4` : chaque test tourne une fois, puis 4 fois de plus. */
const VITEST_REPETE = "pnpm exec vitest run --repeats 4";
const E2E = "pnpm test:e2e";
const PASSAGES_E2E = 3;
const PORT_PAR_DEFAUT = 3000;

/** Lance une commande du projet ; vrai si elle sort en code 0. */
function lancer(commande: string, variables: NodeJS.ProcessEnv): boolean {
  // Une chaîne constante, passée au shell : `pnpm` est un `.cmd` sous Windows.
  const resultat = spawnSync(commande, {
    stdio: "inherit",
    shell: true,
    env: variables,
  });
  return resultat.status === 0;
}

/** Vrai si un serveur répond déjà sur ce port de la machine. */
function portOccupe(port: number): Promise<boolean> {
  return new Promise((repondre) => {
    const sonde = connect({ port, host: "localhost" });
    sonde.once("connect", () => {
      sonde.destroy();
      repondre(true);
    });
    sonde.once("error", () => repondre(false));
  });
}

/** Les 3 passages E2E sur une base remise à zéro ; lève au premier rouge. */
async function rejouerE2e(): Promise<void> {
  const url = lireUrlBaseE2e(
    lireVariableLocale("DATABASE_URL_E2E", "DATABASE_URL"),
  );
  const port = Number(variablesDuProcessus.PORT ?? PORT_PAR_DEFAUT);
  if (await portOccupe(port)) {
    throw new Error(`Refus : le port ${port} est occupé ; arrêter ce serveur.`);
  }
  const variables = {
    ...variablesDuProcessus,
    DATABASE_URL: url.href,
    PORT: String(port),
  };
  for (let passage = 1; passage <= PASSAGES_E2E; passage += 1) {
    await reinitialiserBaseLocale(url, BASE_E2E);
    if (!lancer(E2E, variables)) {
      throw new Error(`E2E : passage ${passage}/${PASSAGES_E2E} rouge.`);
    }
    console.info(`E2E : passage ${passage}/${PASSAGES_E2E} vert.`);
  }
}

async function chercher(): Promise<void> {
  if (!lancer(VITEST_REPETE, variablesDuProcessus)) {
    throw new Error("Vitest : un test au moins a échoué sur ses 5 passages.");
  }
  await rejouerE2e();
  console.info("Aucun test instable trouvé.");
}

chercher().catch((erreur: unknown) => {
  console.error(erreur instanceof Error ? erreur.message : erreur);
  process.exitCode = 1;
});
