// Parcours de bout en bout de s02 (AC1) : le chef installé, connecté, crée un client depuis
// l'accueil ; la liste, rendue par le serveur, relit en base la fiche enregistrée, et le
// formulaire de modification en relit l'adresse. L'entreprise est installée une seule fois
// par `installation.setup.ts` ; le compte vient de `compte-e2e.ts`.
import { expect, test } from "@playwright/test";
import { COMPTE_E2E } from "./compte-e2e";

const CLIENT = {
  nom: "Salle des Fêtes Démo",
  email: "salle.fetes@example.com",
  telephone: "04 72 00 00 00",
  rue: "12 place de la Démo",
  codePostal: "69002",
  ville: "Lyon",
};

test("AC1 — créer un client l'affiche dans la liste", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByTestId("champ-email").fill(COMPTE_E2E.email);
  await page.getByTestId("champ-mot-de-passe").fill(COMPTE_E2E.motDePasse);
  await page.getByTestId("bouton-connexion").click();
  await expect(page).toHaveURL("/");

  await page.getByTestId("lien-clients").click();
  await page.getByTestId("lien-nouveau-client").click();
  await expect(page).toHaveURL("/clients/nouveau");
  await page.getByTestId("champ-nom").fill(CLIENT.nom);
  await page.getByTestId("champ-email").fill(CLIENT.email);
  await page.getByTestId("champ-telephone").fill(CLIENT.telephone);
  await page.getByTestId("champ-rue").fill(CLIENT.rue);
  await page.getByTestId("champ-code-postal").fill(CLIENT.codePostal);
  await page.getByTestId("champ-ville").fill(CLIENT.ville);
  await page.getByTestId("bouton-enregistrer").click();

  // La liste relue en base, après un rechargement : une ligne, la fiche saisie.
  await expect(page).toHaveURL("/clients");
  await page.reload();
  const ligne = page.getByTestId("ligne-client");
  await expect(ligne).toHaveCount(1);
  await expect(ligne.getByTestId("client-nom")).toHaveText(CLIENT.nom);
  await expect(ligne.getByTestId("client-email")).toHaveText(CLIENT.email);
  await expect(ligne.getByTestId("client-telephone")).toHaveText(
    CLIENT.telephone,
  );
  await expect(ligne.getByTestId("client-ville")).toHaveText(CLIENT.ville);

  // L'adresse, absente de la liste, est bien persistée : la fiche la relit.
  await ligne.getByTestId("lien-modifier").click();
  await expect(page).toHaveURL(/\/clients\/[0-9a-f-]{36}$/);
  await expect(page.getByTestId("champ-rue")).toHaveValue(CLIENT.rue);
  await expect(page.getByTestId("champ-code-postal")).toHaveValue(
    CLIENT.codePostal,
  );
});
