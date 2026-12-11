// Tableau de cas de la normalisation des noms pour la recherche (ADR 020) : minuscules et
// accents retirés, le reste du texte intact.
import { expect, it } from "vitest";
import { normaliserPourRecherche } from "./recherche";

it.each([
  ["Benoît", "benoit"],
  ["ÉLODIE Çà Là", "elodie ca la"],
  ["Société Générale Ñandú", "societe generale nandu"],
  ["Cœur d'Œuvre", "cœur d'œuvre"],
  ["100 % _démo_", "100 % _demo_"],
  ["", ""],
])("normaliserPourRecherche(%j) → %j", (texte, attendu) => {
  expect(normaliserPourRecherche(texte)).toBe(attendu);
});
