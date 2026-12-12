// Titre `h1` des gabarits (docs/design-system.md, « Layout and page templates »), au style
// de la vitrine docs/design/app.html : 30 px (24 px sur téléphone), extra-gras, lettres
// resserrées. Un seul `h1` par écran, posé par le gabarit.
import type { ReactNode } from "react";

/** Le titre de l'écran. */
export function TitreDePage({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-total leading-[1.15] font-extrabold tracking-[-0.025em] text-balance sm:text-titre">
      {children}
    </h1>
  );
}
