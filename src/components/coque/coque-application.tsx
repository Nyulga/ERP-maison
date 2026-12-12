// Coque des écrans connectés (docs/design-system.md, « Layout » ; vitrine docs/design/app.html) :
// le menu latéral à gauche, puis la zone principale avec sa barre du haut de 68 px (fil
// d'Ariane à gauche, bascule du thème à droite) et le contenu, tous deux dans un même
// conteneur centré de 1920 px au plus (la barre s'aligne sur les bords des cartes),
// marges de 36 px, blocs espacés de 20 px. Sous 1024 px, le menu passe dans un tiroir ouvert
// par le bouton « Menu » de la barre du haut, et les marges se resserrent (16 px sur téléphone). La barre du haut ne porte jamais l'action
// principale d'une page : celle-ci reste dans l'en-tête du gabarit. Le groupe `coque` permet
// au fil d'Ariane de lire ce que la page signale (page introuvable, `fil-ariane.tsx`).
import type { ReactNode } from "react";
import { BasculeTheme } from "@/components/theme/bascule-theme";
import { FilAriane } from "./fil-ariane";
import {
  ContenuDuMenu,
  MenuLateral,
  type ProprietesMenuLateral,
} from "./menu-lateral";
import { MenuTiroir } from "./menu-tiroir";

export type ProprietesCoqueApplication = ProprietesMenuLateral & {
  /** La page affichée dans la zone principale. */
  children: ReactNode;
};

/** Cadre commun à tous les écrans connectés : menu, barre du haut et contenu. */
export function CoqueApplication({
  children,
  ...menu
}: ProprietesCoqueApplication) {
  const contenuDuMenu = <ContenuDuMenu {...menu} />;
  return (
    <div className="group/coque flex min-h-screen">
      <MenuLateral>{contenuDuMenu}</MenuLateral>
      <div className="min-w-0 flex-1 px-4 pb-10 sm:px-6 lg:px-9 lg:pb-14">
        <div className="mx-auto w-full max-w-480">
          <header className="flex h-16 items-center justify-between gap-3 lg:h-17 lg:gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <MenuTiroir>{contenuDuMenu}</MenuTiroir>
              <FilAriane />
            </div>
            <BasculeTheme />
          </header>
          <main className="flex flex-col gap-5">{children}</main>
        </div>
      </div>
    </div>
  );
}
