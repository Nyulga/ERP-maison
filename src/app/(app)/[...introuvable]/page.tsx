// Toute adresse qu'aucun écran ne sert (chore crud-corrections) : elle répond « introuvable »
// dans la coque (`../not-found.tsx`), au lieu de la page 404 anglaise de Next.js hors de la
// coque. Les adresses connues (`/connexion`, `/clients`…) restent servies par leur écran : une
// route fixe passe toujours avant celle-ci. Le layout `(app)` exige déjà la session.
import { notFound } from "next/navigation";

export default function AdresseInconnue() {
  notFound();
}
