// Accueil (s01 AC1, AC6) : réservé à une session valide, relue en base à chaque requête ;
// affiche le membre, son entreprise et ses réglages, et mène à la liste des clients (s02).
// Sans style jusqu'au cours DS-06.
import Link from "next/link";
import { redirect } from "next/navigation";
import { seDeconnecter } from "@/app/actions-session";
import {
  formaterCentimes,
  formaterPointsDeBase,
  libelleDuRole,
} from "@/app/affichage";
import { serviceEquipe } from "@/assemblage/equipe";
import { exigerSession } from "@/assemblage/session";
import { Button } from "@/components/ui/button";

export default async function Accueil() {
  const contexte = await exigerSession();
  const accueil = await serviceEquipe.lireAccueil(contexte);
  if (!accueil) redirect("/connexion");
  const { membre, entreprise, reglages } = accueil;

  return (
    <div>
      <h1>{entreprise.nom}</h1>
      <p>
        <span data-testid="membre-nom">{membre.nom}</span>
        {" — "}
        <span data-testid="membre-role">{libelleDuRole(membre.role)}</span>
      </p>
      <nav aria-label="Menu principal">
        <Link href="/clients" data-testid="lien-clients">
          Clients
        </Link>
      </nav>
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
        <Button
          type="submit"
          variant="outline"
          data-testid="bouton-deconnexion"
        >
          Se déconnecter
        </Button>
      </form>
    </div>
  );
}
