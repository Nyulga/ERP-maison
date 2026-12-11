// Accueil (s01 AC1, AC6) : réservé à une session valide, relue en base à chaque requête ;
// affiche le membre, son entreprise et ses réglages. Sans style jusqu'au cours DS-06.
import { redirect } from "next/navigation";
import { serviceEquipe } from "@/assemblage/equipe";
import { exigerSession } from "@/assemblage/session";
import { seDeconnecter } from "./actions-session";
import {
  formaterCentimes,
  formaterPointsDeBase,
  libelleDuRole,
} from "./affichage";

export default async function Accueil() {
  const contexte = await exigerSession();
  const accueil = await serviceEquipe.lireAccueil(contexte);
  if (!accueil) redirect("/connexion");
  const { membre, entreprise, reglages } = accueil;

  return (
    <main>
      <h1>{entreprise.nom}</h1>
      <p>
        <span data-testid="membre-nom">{membre.nom}</span>
        {" — "}
        <span data-testid="membre-role">{libelleDuRole(membre.role)}</span>
      </p>
      <h2>Réglages</h2>
      <dl>
        <dt>Taux horaire HT</dt>
        <dd data-testid="reglage-taux-horaire">
          {formaterCentimes(reglages.tauxHoraireCentimes)}
        </dd>
        <dt>Taux de TVA</dt>
        <dd data-testid="reglage-taux-tva">
          {formaterPointsDeBase(reglages.tauxTvaPointsBase)}
        </dd>
      </dl>
      <form action={seDeconnecter}>
        <button type="submit" data-testid="bouton-deconnexion">
          Se déconnecter
        </button>
      </form>
    </main>
  );
}
