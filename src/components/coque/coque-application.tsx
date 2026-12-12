// Coque des écrans connectés (docs/design-system.md, « Layout » ; vitrine docs/design/app.html) :
// le menu latéral à gauche, puis la zone principale avec sa barre du haut de 68 px (fil
// d'Ariane à gauche, bascule du thème à droite) et le contenu centré, 1104 px au plus,
// marges de 36 px, blocs espacés de 20 px. La barre du haut ne porte jamais l'action
// principale d'une page : celle-ci reste dans l'en-tête du gabarit.
import type { ReactNode } from "react";
import { BasculeTheme } from "@/components/theme/bascule-theme";
import { FilAriane } from "./fil-ariane";
import { MenuLateral, type ProprietesMenuLateral } from "./menu-lateral";

export type ProprietesCoqueApplication = ProprietesMenuLateral & {
  /** La page affichée dans la zone principale. */
  children: ReactNode;
};

/** Cadre commun à tous les écrans connectés : menu, barre du haut et contenu. */
export function CoqueApplication({
  children,
  ...menu
}: ProprietesCoqueApplication) {
  return (
    <div className="flex min-h-screen">
      <MenuLateral {...menu} />
      <div className="min-w-0 flex-1 px-9 pb-14">
        <header className="flex h-17 items-center justify-between gap-4">
          <FilAriane />
          <BasculeTheme />
        </header>
        <main className="mx-auto flex max-w-276 flex-col gap-5">
          {children}
        </main>
      </div>
    </div>
  );
}
