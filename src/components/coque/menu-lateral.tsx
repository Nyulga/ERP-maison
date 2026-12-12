// Menu latéral de la coque (docs/design-system.md, « Layout » ; vitrine docs/design/app.html) :
// plein bleu nuit, fixe à gauche sur 264 px au bureau, dans un tiroir sur téléphone. En haut
// l'entreprise connectée et son monogramme, au milieu les écrans, en bas le membre connecté
// et « Se déconnecter ». Composant serveur : il ne reçoit que des textes à afficher, jamais
// d'identifiant de session, de jeton ni d'`entrepriseId` (règle `secrets-et-donnees-sensibles`).
import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { initialesDe } from "@/lib/initiales";
import { CLASSES_DU_MENU } from "./classes-du-menu";
import { NavigationPrincipale } from "./navigation-principale";

/** Le membre connecté, tel qu'il s'affiche : son nom et le libellé de son rôle. */
export type MembreAffiche = { nom: string; role: string };

export type ProprietesMenuLateral = {
  /** Nom de l'entreprise de la session. */
  entreprise: string;
  membre: MembreAffiche;
  /** Action serveur de la déconnexion, soumise par le bouton du menu utilisateur. */
  actionDeconnexion: () => Promise<void>;
};

/** En-tête du menu : monogramme ambre et nom de l'entreprise connectée. */
function EnteteEntreprise({ nom }: { nom: string }) {
  return (
    <div className="flex items-center gap-3 px-1.5 py-1">
      <span
        aria-hidden
        className="grid size-10.5 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-fort font-extrabold tracking-[-0.02em] text-sidebar-primary-foreground"
      >
        {initialesDe(nom)}
      </span>
      <p
        className="text-corps leading-tight font-bold"
        data-testid="menu-entreprise"
      >
        {nom}
      </p>
    </div>
  );
}

/** Bas du menu : qui est connecté, et la sortie. */
function MenuUtilisateur({
  membre,
  actionDeconnexion,
}: Omit<ProprietesMenuLateral, "entreprise">) {
  return (
    <div className="mt-auto flex flex-col gap-2.5 rounded-xl border border-sur-sombre/16 bg-sur-sombre/8 p-2.5 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <Avatar
          aria-hidden
          className="bg-sidebar-primary text-sidebar-primary-foreground"
        >
          <AvatarFallback>{initialesDe(membre.nom)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-bold" data-testid="menu-membre-nom">
            {membre.nom}
          </p>
          <p className="text-note text-sur-sombre-2">{membre.role}</p>
        </div>
      </div>
      <form action={actionDeconnexion}>
        <Button
          type="submit"
          variant="verre"
          size="sm"
          className="w-full focus-visible:outline-sidebar-ring"
          data-testid="menu-deconnexion"
        >
          <LogOut aria-hidden />
          Se déconnecter
        </Button>
      </form>
    </div>
  );
}

/** Ce que contient le menu : l'entreprise, les écrans, puis le membre connecté. */
export function ContenuDuMenu(proprietes: ProprietesMenuLateral) {
  return (
    <>
      <EnteteEntreprise nom={proprietes.entreprise} />
      <NavigationPrincipale />
      <MenuUtilisateur
        membre={proprietes.membre}
        actionDeconnexion={proprietes.actionDeconnexion}
      />
    </>
  );
}

/**
 * Le menu de l'application, fixe à gauche de chaque écran connecté, à partir de 1024 px de
 * large ; en dessous, il est dans le tiroir (`MenuTiroir`).
 */
export function MenuLateral({ children }: { children: ReactNode }) {
  return (
    <aside
      aria-label="Menu de l'application"
      className={`sticky top-0 hidden h-screen w-66 shrink-0 lg:flex ${CLASSES_DU_MENU}`}
    >
      {children}
    </aside>
  );
}
