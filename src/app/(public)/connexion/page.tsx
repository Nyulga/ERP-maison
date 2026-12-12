// Écran de connexion (s01), sur le gabarit Public (docs/design-system.md) : la carte du bloc
// `FormulaireConnexion`, centrée par `src/app/(public)/layout.tsx`. Hors de la coque, la page
// pose elle-même son `<main>`, à la largeur de la carte.
import { FormulaireConnexion } from "./formulaire-connexion";

export default function Connexion() {
  return (
    <main className="w-full max-w-sm">
      <FormulaireConnexion />
    </main>
  );
}
