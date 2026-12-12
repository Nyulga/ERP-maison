// Layout des écrans connectés (groupe de routes `(app)` : aucune URL ne change ; leçon DS-04,
// docs/design-system.md). Il relit la session et l'entreprise, puis pose la coque : menu
// latéral, barre du haut, contenu. Seuls des textes à afficher partent vers la coque (nom de
// l'entreprise, nom et rôle du membre) : ni jeton, ni identifiant de session, ni
// `entrepriseId`. Un layout ne se réaffiche pas d'une page à l'autre (guide Next.js,
// `layout.md`) : chaque page garde donc son propre `exigerSession()`.
import { redirect } from "next/navigation";
import { seDeconnecter } from "@/app/actions-session";
import { libelleDuRole } from "@/app/affichage";
import { serviceEquipe } from "@/assemblage/equipe";
import { exigerSession } from "@/assemblage/session";
import { CoqueApplication } from "@/components/coque/coque-application";

export default async function LayoutApplication({
  children,
}: LayoutProps<"/">) {
  const contexte = await exigerSession();
  const accueil = await serviceEquipe.lireAccueil(contexte);
  if (!accueil) redirect("/connexion");
  const { membre, entreprise } = accueil;

  return (
    <CoqueApplication
      entreprise={entreprise.nom}
      membre={{ nom: membre.nom, role: libelleDuRole(membre.role) }}
      actionDeconnexion={seDeconnecter}
    >
      {children}
    </CoqueApplication>
  );
}
